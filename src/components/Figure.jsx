import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { stage } from "./stage";

// "Miles Morales Updated Version" by CVRxEarth, CC BY 4.0. Credited on the page; see Contact.jsx.
const MODEL = "/models/miles.glb";
const KNIT = "1300."; // Radians per metre of suit: a stitch about 5 mm across.
const EYES = 1.508; // height of his lenses above the ground, in metres
const { lerp, clamp } = THREE.MathUtils;
const unit = (t) => clamp(t, 0, 1);
const ease = (t) => t * t * (3 - 2 * t);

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
    // The file was saved mid-glance. Square the head up using the line between the two lenses.
    scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      if (o.material?.name !== "Eyes") return;
      const at = o.geometry.attributes.position, v = new THREE.Vector3(), sides = [new THREE.Vector3(), new THREE.Vector3()], count = [0, 0];
      const middle = new THREE.Box3().setFromBufferAttribute(at).getCenter(new THREE.Vector3());
      for (let i = 0; i < at.count; i++) { v.fromBufferAttribute(at, i); const side = v.x > middle.x ? 1 : 0; sides[side].add(v); count[side]++; }
      const line = sides[1].divideScalar(count[1]).applyMatrix4(o.matrixWorld).sub(sides[0].divideScalar(count[0]).applyMatrix4(o.matrixWorld)).normalize();
      const up = bones.Head.parent.getWorldQuaternion(new THREE.Quaternion());
      const square = new THREE.Quaternion().setFromUnitVectors(line, new THREE.Vector3(1, 0, 0));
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
    return { scene, bones, poses };
  }, [scene]);
}

function Miles({ pointer, still }) {
  const { scene, bones, poses } = usePosedModel();
  const root = useRef();
  const { camera, size, gl } = useThree();
  const look = useRef({ x: 0, y: 0, vx: 0, vy: 0, clock: 0, landed: -9, was: "perched" });
  const q = useMemo(() => ({ a: new THREE.Quaternion(), e: new THREE.Euler(0, 0, 0, "YXZ"), p: new THREE.Quaternion(), v: new THREE.Vector3() }), []);

  // Turn a bone about the world's axes, whatever way the rig left its own pointing.
  const nudge = (bone, pitch, yaw, roll) => {
    bone.parent.getWorldQuaternion(q.p);
    q.a.setFromEuler(q.e.set(pitch, yaw, roll));
    bone.quaternion.premultiply(q.p.clone().invert().multiply(q.a).multiply(q.p));
    bone.updateMatrixWorld(true);
  };

  useFrame((_, delta) => {
    const s = look.current, dt = Math.min(delta, .05), t = (s.clock += dt);
    const swinging = stage.phase === "swing";
    if (s.was === "swing" && !swinging) s.landed = t;
    s.was = stage.phase;
    root.current.visible = stage.phase !== "waiting";

    const p = swinging ? unit(stage.t) : 1, home = ease(unit((p - .6) / .4));
    for (const k in bones) bones[k].quaternion.slerpQuaternions(poses.swing[k], poses.stand[k], home);

    // He crosses the frame whole and small, then the camera meets him as he stops.
    const narrow = size.width / size.height < .9;
    const close = narrow ? { h: .86, y: 1.515 } : { h: .57, y: 1.4 };
    const since = t - s.landed, shake = since < 1 && !still ? Math.exp(-since * 7.4) * Math.sin(since * 15) * .023 : 0;
    const near = swinging ? ease(unit((p - .52) / .4)) : 1;
    const h = lerp(3.5, close.h, near), y = lerp(1.1, close.y, near) + shake;
    pointer.current.eyes = .5 - (EYES - close.y) / close.h;
    const z = h / 2 / Math.tan(camera.fov * Math.PI / 360);
    camera.position.set(0, y, z); camera.lookAt(0, y, 0);
    const wide = h * size.width / size.height, air = 1 - home;
    root.current.position.set(
      lerp(-wide * .6, 0, ease(p)) * 1,
      lerp(1.5, 0, ease(p)) - Math.sin(Math.PI * unit(p * 1.15)) * .85 * air, 0);
    root.current.rotation.set(0, air * .42, air * lerp(-.62, .3, p));
    root.current.updateMatrixWorld(true);

    const seen = pointer.current.seen && !swinging && !still;
    const tx = swinging ? .45 : still ? -.2 : seen ? pointer.current.x : Math.sin(t * .5) * .55;
    const ty = swinging || still ? 0 : seen ? pointer.current.y : Math.sin(t * .33) * .18;
    const pull = still ? 1 : 1 - Math.exp(-dt * 8), lag = still ? 1 : 1 - Math.exp(-dt * 3.4);
    s.x += (tx - s.x) * pull; s.y += (ty - s.y) * pull;
    s.vx += (s.x - s.vx) * lag; s.vy += (s.y - s.vy) * lag;
    const breath = still ? 0 : Math.sin(t * 1.6);
    // Head leads; neck and chest follow later and less.
    nudge(bones.Spine2, -.012 * breath - s.vy * .03, s.vx * .13, 0);
    nudge(bones.Neck, -s.vy * .05, s.vx * .06, s.vx * .02);
    nudge(bones.Head, -s.y * (s.y < 0 ? .13 : .22), s.x * .58, -s.x * s.y * .16);
    nudge(bones.LeftShoulder, 0, 0, .014 * breath); nudge(bones.RightShoulder, 0, 0, -.014 * breath);

    if (swinging) {
      const box = gl.domElement.getBoundingClientRect();
      camera.updateMatrixWorld();
      for (const [key, bone] of [["grip", "LeftHand"], ["cast", "RightHand"]]) {
        bones[bone].getWorldPosition(q.v).project(camera);
        stage[key][0] = box.x + (q.v.x + 1) * box.width / 2;
        stage[key][1] = box.y + (1 - q.v.y) * box.height / 2;
      }
    }
  });
  return <group ref={root}><primitive object={scene} /></group>;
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

/** Reports once the model is in the scene, which is when the entrance may start. */
function Ready() {
  useEffect(() => { stage.ready = true; return () => { stage.ready = false; }; }, []);
  return null;
}

useLoader.preload(GLTFLoader, MODEL, loader => loader.setMeshoptDecoder(MeshoptDecoder));

export default function Figure() {
  const wrap = useRef(null);
  const pointer = useRef({ x: 0, y: 0, seen: false });
  const [visible, setVisible] = useState(true);
  const [still, setStill] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setStill(motion.matches);
    const move = (e) => {
      if (e.pointerType === "touch") return; // Touch has its own events below; these stop as soon as a drag becomes a scroll.
      // Aim from his face, not the middle of the window, so he meets the cursor.
      const box = wrap.current.getBoundingClientRect();
      const dx = e.clientX - (box.left + box.width / 2), dy = e.clientY - (box.top + box.height * (pointer.current.eyes ?? .3));
      pointer.current = { ...pointer.current, x: clamp(dx / (innerWidth * .48), -1, 1), y: clamp(-dy / (innerHeight * .6), -1, 1), seen: true };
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
    motion.addEventListener("change", change);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    window.addEventListener("touchstart", finger, { passive: true }); window.addEventListener("touchmove", finger, { passive: true });
    window.addEventListener("touchend", lifted); window.addEventListener("touchcancel", lifted);
    document.documentElement.addEventListener("pointerleave", pointerGone);
    return () => {
      window.removeEventListener("scroll",refresh); document.removeEventListener("visibilitychange",refresh); motion.removeEventListener("change", change);
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", move);
      clearTimeout(resting);
      window.removeEventListener("touchstart", finger); window.removeEventListener("touchmove", finger);
      window.removeEventListener("touchend", lifted); window.removeEventListener("touchcancel", lifted);
      document.documentElement.removeEventListener("pointerleave", pointerGone);
    };
  }, []);
  return <div className="figure" ref={wrap} aria-hidden="true">
    <Canvas flat dpr={[1, 2]} camera={{ fov: 22, near: .1, far: 40 }} gl={{ antialias: true, alpha: true }} frameloop={!visible || still ? "demand" : "always"} style={{ pointerEvents: "none" }}>
      <Studio /><Miles pointer={pointer} still={still} /><Ready />
    </Canvas>
  </div>;
}
