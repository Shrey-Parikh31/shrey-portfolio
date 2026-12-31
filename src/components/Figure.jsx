import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { calm, onCalm } from "./motion";

// "Miles Morales Updated Version" by CVRxEarth, CC BY 4.0. Credited on the page; see Contact.jsx.
const MODEL = "/models/miles.glb";
const KNIT = "1300."; // Radians per metre of suit: a stitch about 5 mm across.
const EYES = 1.508; // height of his lenses above the ground, in metres
const { clamp } = THREE.MathUtils;
const unit = (t) => clamp(t, 0, 1);
const ease = (t) => t * t * (3 - 2 * t);
const LEVEL = -.245; // his resting face pointed 14 degrees at the floor; this lifts it to the viewer
const TURN = .74; // how far a full look sideways turns his face: chest, neck and head together, in radians
const HOLD = 1, SWING = 1.3; // seconds he holds the middle, then swings to his side

// Each pose says which way a limb points in world space; the joint rotations are worked out from the rig once.
const CHAIN = {
  LeftArm: "LeftForeArm", LeftForeArm: "LeftHand", RightArm: "RightForeArm", RightForeArm: "RightHand",
  LeftUpLeg: "LeftLeg", LeftLeg: "LeftFoot", RightUpLeg: "RightLeg", RightLeg: "RightFoot",
};
const POSES = {
  stand: { LeftArm: [.3, -1, -.06], LeftForeArm: [.12, -1, .22], RightArm: [-.3, -1, -.06], RightForeArm: [-.12, -1, .22] },
  swing: {
    LeftArm: [.34, 1, .1], LeftForeArm: [.1, 1, .16], RightArm: [-1, .02, -.12], RightForeArm: [-1, .34, .06],
    LeftUpLeg: [.3, -.62, .62], LeftLeg: [.06, -.86, -.5], RightUpLeg: [-.34, -.86, .12], RightLeg: [-.62, -.66, -.62],
  },
};

function usePosedModel() {
  const { scene } = useLoader(GLTFLoader, MODEL, loader => loader.setMeshoptDecoder(MeshoptDecoder));
  return useMemo(() => {
    const bones = {};
    scene.traverse((o) => { const name = /^mixamorig:?(\w+?)_\d+$/.exec(o.name)?.[1]; if (name) bones[name] = o; });
    // The lenses hang off a control bone; give them to the bone that actually turns.
    scene.traverse((o) => { if (/^Ctrl_Head/.test(o.name)) [...o.children].forEach((child) => bones.Head.add(child)); });
    scene.traverse((o) => {
      if (!o.isMesh) return;
      o.frustumCulled = false;
      const from = o.material, lens = from.name === "Eyes", suit = from.name === "HEAD";
      o.material = new THREE.MeshPhysicalMaterial({
        name: from.name, map: from.map, normalMap: from.normalMap, color: suit ? "#6a6a71" : from.color, side: suit ? THREE.DoubleSide : from.side, transparent: from.transparent, alphaTest: from.alphaTest,
        roughness: lens ? .31 : .74, metalness: 0, clearcoat: suit ? .085 : 0, clearcoatRoughness: .6, envMapIntensity: suit ? .22 : .3,
        emissive: lens ? "#fff" : "#000", emissiveIntensity: lens ? .35 : 0,
      });
      // The mesh has small gaps at the joints. Seen through one, the far side of the suit should read as shadow.
      if (suit) o.material.onBeforeCompile = (shader) => {
        // A fine knit, tied to the body so it turns with him. It fades out where the threads would be thinner than a pixel.
        shader.vertexShader = "varying vec3 vRest;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvRest = position;");
        shader.fragmentShader = "varying vec3 vRest;\n" + shader.fragmentShader.replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
          vec3 knit = vRest * KNIT; vec2 cell = vec2(knit.x + knit.z, knit.y);
          float far = max(length(dFdx(cell)), length(dFdy(cell)));
          float thread = (sin(cell.x + cell.y) * sin(cell.x - cell.y)) * (1. - smoothstep(.7, 1.9, far));
          roughnessFactor = clamp(roughnessFactor - thread * .16, .2, 1.); diffuseColor.rgb *= 1. + thread * .2;`.replace("KNIT", KNIT));
        shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", "if (!gl_FrontFacing) outgoingLight = vec3(.012);\n#include <opaque_fragment>");
      };
    });
    // The file was saved mid-glance, chin down. Square the head up using the line between the two lenses, then lift it level.
    let lenses;
    scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      if (o.material?.name !== "Eyes") return;
      const at = o.geometry.attributes.position, v = new THREE.Vector3(), sides = [new THREE.Vector3(), new THREE.Vector3()], count = [0, 0];
      const middle = new THREE.Box3().setFromBufferAttribute(at).getCenter(new THREE.Vector3());
      for (let i = 0; i < at.count; i++) { v.fromBufferAttribute(at, i); const side = v.x > middle.x ? 1 : 0; sides[side].add(v); count[side]++; }
      const line = sides[1].divideScalar(count[1]).applyMatrix4(o.matrixWorld).sub(sides[0].divideScalar(count[0]).applyMatrix4(o.matrixWorld)).normalize();
      const up = bones.Head.parent.getWorldQuaternion(new THREE.Quaternion());
      const square = new THREE.Quaternion().setFromUnitVectors(line, new THREE.Vector3(1, 0, 0));
      square.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), LEVEL));
      lenses = { mesh: o, middle };
      bones.Head.quaternion.premultiply(up.clone().invert().multiply(square).multiply(up));
    });
    const rest = Object.fromEntries(Object.entries(bones).map(([k, b]) => [k, b.quaternion.clone()]));
    const from = new THREE.Vector3(), tip = new THREE.Vector3(), want = new THREE.Vector3(), turn = new THREE.Quaternion(), parent = new THREE.Quaternion(), own = new THREE.Quaternion();
    const poses = {};
    for (const [name, aims] of Object.entries(POSES)) {
      for (const k in bones) bones[k].quaternion.copy(rest[k]);
      scene.updateMatrixWorld(true);
      for (const [k, next] of Object.entries(CHAIN)) {
        if (!aims[k]) continue;
        bones[k].getWorldPosition(from); bones[next].getWorldPosition(tip);
        turn.setFromUnitVectors(tip.sub(from).normalize(), want.set(...aims[k]).normalize());
        bones[k].getWorldQuaternion(own); bones[k].parent.getWorldQuaternion(parent);
        bones[k].quaternion.copy(parent.invert().multiply(turn.multiply(own)));
        bones[k].updateMatrixWorld(true);
      }
      poses[name] = Object.fromEntries(Object.entries(bones).map(([k, b]) => [k, b.quaternion.clone()]));
    }
    return { scene, bones, poses, lenses };
  }, [scene]);
}

function Miles({ pointer, still, skip, onStage }) {
  const { scene, bones, poses, lenses } = usePosedModel();
  const root = useRef();
  const { camera, size, gl } = useThree();
  const look = useRef({ x: 0, y: 0, vx: 0, vy: 0, stage: "", landed: -9 });
  const q = useMemo(() => ({ a: new THREE.Quaternion(), e: new THREE.Euler(0, 0, 0, "YXZ"), p: new THREE.Quaternion(), v: new THREE.Vector3() }), []);
  const web = useMemo(() => new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
    new THREE.LineBasicMaterial({ color: "#f3f3f1", transparent: true, opacity: 0 })), []);

  // Turn a bone about the world's axes, whatever way the rig left its own pointing.
  const nudge = (bone, pitch, yaw, roll) => {
    bone.parent.getWorldQuaternion(q.p);
    q.a.setFromEuler(q.e.set(pitch, yaw, roll));
    bone.quaternion.premultiply(q.p.clone().invert().multiply(q.a).multiply(q.p));
    bone.updateMatrixWorld(true);
  };

  useFrame((_, delta) => {
    // Real time, not counted frames, so a slow machine still sees the swing finish on schedule.
    const s = look.current, dt = Math.min(delta, .05), t = (performance.now() - (s.start ??= performance.now())) / 1000;
    // He holds the middle for a moment, then swings out to his side of the cover. A scroll, click or key skips to the end.
    const p = still || skip.current ? 1 : unit((t - HOLD) / SWING);
    const stage = p <= 0 ? "hold" : p < 1 ? "swing" : "set";
    if (stage !== s.stage) { if (stage === "set" && s.stage) s.landed = t; s.stage = stage; onStage(stage); }
    const grip = p > 0 && p < 1 ? ease(unit(p * 5)) * (1 - ease(unit((p - .68) / .32))) : 0;
    for (const k in bones) bones[k].quaternion.slerpQuaternions(poses.stand[k], poses.swing[k], grip);

    // Chest-up portrait. The camera stays level with his eyes and the picture is shifted instead, so we never look up at him.
    const narrow = size.width / size.height < .9;
    // Phones have no free side, so there he is smaller and stands beside the name at the top.
    const frame = narrow ? { h: 2.1, y: .82 } : { h: .8, y: 1.37 };
    const z = frame.h / 2 / Math.tan(camera.fov * Math.PI / 360);
    camera.position.set(0, EYES, z); camera.lookAt(0, EYES, 0);
    camera.setViewOffset(size.width, size.height, 0, (EYES - frame.y) / frame.h * size.height, size.width, size.height);
    const wide = frame.h * size.width / size.height, side = wide * (narrow ? .27 : .3), arc = Math.sin(Math.PI * p);
    // On a wide screen he starts in the middle; on a phone he swings in from off the left edge.
    const start = narrow ? -wide * .8 : 0;
    const since = t - s.landed, settle = since < 1 && !still ? Math.exp(-since * 6) * Math.sin(since * 13) * .02 : 0;
    root.current.position.set(start + (side - start) * ease(p), -arc * (narrow ? .4 : .2) + settle, 0);
    root.current.rotation.set(0, -arc * .22, -arc * .16);
    root.current.updateMatrixWorld(true);

    const seen = pointer.current.seen && !still && stage === "set";
    // He stands to one side, so looking straight at the viewer means turning back toward the camera by that much.
    // That is his resting look; the cursor moves him away from it, and when it leaves the page he comes back.
    const home = -Math.atan2(side, z) / TURN;
    const tx = stage === "swing" ? .55 : stage === "hold" ? 0 : seen ? home + pointer.current.x * .8 : home;
    const ty = seen ? pointer.current.y : 0;
    const pull = still ? 1 : 1 - Math.exp(-dt * 8), lag = still ? 1 : 1 - Math.exp(-dt * 3.4);
    s.x += (tx - s.x) * pull; s.y += (ty - s.y) * pull;
    s.vx += (s.x - s.vx) * lag; s.vy += (s.y - s.vy) * lag;
    const breath = still ? 0 : Math.sin(t * 1.6);
    // Head leads; neck and chest follow later and less. Up and down are kept small so his chin never drops onto his chest.
    nudge(bones.Spine2, -.012 * breath - s.vy * .03, s.vx * .13, 0);
    nudge(bones.Neck, -s.vy * .05, s.vx * .06, s.vx * .02);
    nudge(bones.Head, -s.y * .17, s.x * .55, -s.x * s.y * .1);
    nudge(bones.LeftShoulder, 0, 0, .014 * breath); nudge(bones.RightShoulder, 0, 0, -.014 * breath);

    // The web runs from his raised hand to a point above the frame, ahead of where he lands.
    const ends = web.geometry.attributes.position;
    bones.LeftHand.getWorldPosition(q.v); ends.setXYZ(0, q.v.x, q.v.y, q.v.z);
    ends.setXYZ(1, side * .78, frame.y + frame.h * .7, 0); ends.needsUpdate = true;
    web.material.opacity = grip * .9; web.visible = grip > .02;

    // Where his eyes are on screen, so the cursor is measured from his face wherever he stands.
    camera.updateMatrixWorld();
    q.v.copy(lenses.middle).applyMatrix4(lenses.mesh.matrixWorld).project(camera);
    const box = gl.domElement.getBoundingClientRect();
    pointer.current.eyeX = box.left + (q.v.x + 1) / 2 * box.width;
    pointer.current.eyeY = box.top + (1 - q.v.y) / 2 * box.height;
  });
  return <><group ref={root}><primitive object={scene} /></group><primitive object={web} /></>;
}

function Studio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const gen = new THREE.PMREMGenerator(gl), env = gen.fromScene(new RoomEnvironment(), .04).texture;
    scene.environment = env;
    return () => { scene.environment = null; env.dispose(); gen.dispose(); };
  }, [gl, scene]);
  return <>
    <directionalLight position={[-2.5, 4, 3]} intensity={1.58} color="#fff4e8" />
    <directionalLight position={[2.4, 2.5, -4.4]} intensity={7} color="#ff5140" />
    <directionalLight position={[-2.8, 2.4, -4.4]} intensity={6} color="#9db4ff" />
  </>;
}


useLoader.preload(GLTFLoader, MODEL, loader => loader.setMeshoptDecoder(MeshoptDecoder));

export default function Figure() {
  const wrap = useRef(null);
  const pointer = useRef({ x: 0, y: 0, seen: false });
  const [visible, setVisible] = useState(true);
  const [still, setStill] = useState(calm);
  const skip = useRef(false);
  // The cover reads his stage to time the name and the words around the swing.
  const onStage = useCallback((stage) => {
    const cover = wrap.current?.parentElement;
    if (!cover) return;
    // Opened in a background tab, the words may already be showing by the time he is first drawn; then he starts in his place.
    if (stage === "hold" && cover.dataset.stage === "set") { skip.current = true; return; }
    cover.dataset.stage = stage;
  }, []);
  useEffect(() => {
    const stopCalm = onCalm(() => setStill(calm()));
    const hurry = () => { skip.current = true; };
    for (const type of ["wheel", "pointerdown", "keydown", "touchstart"]) window.addEventListener(type, hurry, { passive: true, once: true });
    const move = (e) => {
      if (e.pointerType === "touch") return; // Touch has its own events below; these stop as soon as a drag becomes a scroll.
      // Aim from his face, not the middle of the window, so he meets the cursor.
      const { eyeX = innerWidth / 2, eyeY = innerHeight / 3 } = pointer.current;
      const dx = e.clientX - eyeX, dy = e.clientY - eyeY;
      pointer.current = { ...pointer.current, x: clamp(dx / (innerWidth * .42), -1, 1), y: clamp(-dy / (innerHeight * .5), -1, 1), seen: true };
    };
    const pointerGone = (e) => { if (e.pointerType !== "touch") away(); };
    const away = () => { pointer.current = { ...pointer.current, seen: false }; };
    let resting = 0;
    const finger = (e) => { clearTimeout(resting); if (e.touches[0]) move(e.touches[0]); };
    const lifted = () => { clearTimeout(resting); resting = setTimeout(away, 2200); };
    const cover = wrap.current;
    const shelf = document.getElementById("issues");
    const refresh = () => setVisible(!document.hidden && shelf.getBoundingClientRect().top > 0 && cover.getBoundingClientRect().bottom > 0);
    window.addEventListener("scroll",refresh,{passive:true});
    document.addEventListener("visibilitychange",refresh);
    refresh();
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    window.addEventListener("touchstart", finger, { passive: true }); window.addEventListener("touchmove", finger, { passive: true });
    window.addEventListener("touchend", lifted); window.addEventListener("touchcancel", lifted);
    document.documentElement.addEventListener("pointerleave", pointerGone);
    return () => {
      window.removeEventListener("scroll",refresh); document.removeEventListener("visibilitychange",refresh); stopCalm();
      for (const type of ["wheel", "pointerdown", "keydown", "touchstart"]) window.removeEventListener(type, hurry);
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", move);
      clearTimeout(resting);
      window.removeEventListener("touchstart", finger); window.removeEventListener("touchmove", finger);
      window.removeEventListener("touchend", lifted); window.removeEventListener("touchcancel", lifted);
      document.documentElement.removeEventListener("pointerleave", pointerGone);
    };
  }, []);
  return <div className="figure" ref={wrap} aria-hidden="true">
    <Canvas flat dpr={[1, 2]} camera={{ fov: 22, near: .1, far: 40 }} gl={{ antialias: true, alpha: true }} frameloop={visible ? "always" : "demand"} style={{ pointerEvents: "none" }}>
      <Studio /><Miles pointer={pointer} still={still} skip={skip} onStage={onStage} />
    </Canvas>
  </div>;
}
