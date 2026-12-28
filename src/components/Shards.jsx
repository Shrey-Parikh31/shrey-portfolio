import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { universes } from "../data/content";

import { drawCover, paintArt, PRINT } from "./bookCovers";

const touch = matchMedia("(hover: none)").matches;

function coverTexture(u) {
  const c = drawCover(u);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// One row over the index on wide screens; two, three and two on narrow ones.
const ROW = universes.map((_, i) => i - (universes.length - 1) / 2).map((i) => [i * 1.76, 0, 0, i * -.035]);
const STACK = [[-.9, 2.3, 0, .04], [.9, 2.3, 0, -.04], [-1.75, 0, 0, .06], [0, 0, 0, 0], [1.75, 0, 0, -.06], [-.9, -2.3, 0, .04], [.9, -2.3, 0, -.04]];

function Shard({ u, slot, i, hovered, onHover, onPick, still, readers, opening }) {
  const ref = useRef();
  const texture = useMemo(() => coverTexture(u), [u]);
  const [x, y, z, r] = slot;
  const on = hovered === u.id;

  const ink = useMemo(() => ({
    point: { value: new THREE.Vector2(-2,-2) },
    direction: { value: new THREE.Vector2(1, 0) },
    strength: { value: 0 },
    phase: { value: 0 },
  }), []);
  const velocity = useRef(0);
  const lastMove = useRef(0);
  const over3D = useRef(null);
  const attachInk = useMemo(() => shader => {
    Object.assign(shader.uniforms, {
      inkPoint: ink.point, inkDirection: ink.direction,
      inkStrength: ink.strength, inkPhase: ink.phase,
    });
    shader.fragmentShader = "uniform vec2 inkPoint, inkDirection; uniform float inkStrength, inkPhase;\n" + shader.fragmentShader;
    const map = THREE.ShaderChunk.map_fragment.replace("texture2D( map, vMapUv )", `texture2D(map, vMapUv - inkDirection *
      (.75 + .25 * sin(dot(vMapUv - inkPoint, vec2(28.0, 41.0)) + inkPhase)) * inkStrength *
      (1.0-smoothstep(0.0,.17,distance(vMapUv,inkPoint))) *
      step(.26,vMapUv.y)*step(vMapUv.y,.59)*step(.077,vMapUv.x)*step(vMapUv.x,.925))`);
    shader.fragmentShader=shader.fragmentShader.replace("#include <map_fragment>",map);
  },[ink]);
  const { camera, gl } = useThree();
  useEffect(() => {
    const registry = readers.current;
    registry.set(u.id, () => {
      const bounds = gl.domElement.getBoundingClientRect();
      const points = [[-.725, 1], [.725, 1], [-.725, -1], [.725, -1]].map(([px, py]) => {
        const point = ref.current.localToWorld(new THREE.Vector3(px, py, .08)).project(camera);
        return [bounds.x + (point.x + 1) * bounds.width / 2, bounds.y + (1 - point.y) * bounds.height / 2];
      });
      const xs = points.map(([x]) => x);
      const ys = points.map(([, y]) => y);
      return new DOMRect(Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    });
    return () => registry.delete(u.id);
  }, [u.id, readers, camera, gl]);
  useEffect(() => () => texture.dispose(), [texture]);

  // p: how far the cover has woken. v: how fast the pointer is crossing it, easing off when it rests.
  const art = useRef({ p: 0, v: 0, t: 0 });
  useFrame(({ clock, pointer }, dt) => {
    const a = art.current, goal = on && !still ? 1 : 0, step = Math.min(.08, dt);
    if (!a.p) a.since = 0;
    if (goal || a.p) {
      a.since += step;
      a.p += Math.sign(goal - a.p) * Math.min(Math.abs(goal - a.p), step / .56);
      a.v += (Math.min(1, velocity.current / .05) - a.v) * Math.min(1, step * 7);
      a.t += step;
      const over = over3D.current;
      // With no pointer to answer, a book taking its turn gets one slow sweep across its drawing instead.
      const sweep = touch && !over ? { x: Math.min(1, a.since / 1.15) * PRINT.across, y: PRINT.down / 2, v: .7 } : null;
      paintArt(texture.image, u, { ...a, x: over && (ink.point.value.x * 512 - PRINT.x) / PRINT.w * PRINT.across, y: over && ((1 - ink.point.value.y) * 704 - PRINT.y) / PRINT.h * PRINT.down, ...sweep });
      texture.needsUpdate = true;
    }
    const m = ref.current;
    const t = clock.elapsedTime;
    ink.strength.value = still ? 0 : velocity.current;
    ink.phase.value = t*7;
    velocity.current *= .91;
    if(still) {
      m.position.set(x,y,z); m.rotation.set(0,r,0); m.scale.setScalar(1); return;
    }
    const bob = Math.sin(t * 0.9 + i * 1.7) * 0.045;
    const lift = on ? 0.5 : 0;
    m.position.x = THREE.MathUtils.lerp(m.position.x, x + pointer.x * 0.1, 0.08);
    m.position.y = THREE.MathUtils.lerp(m.position.y, y + bob + (on ? .1 : 0) + pointer.y * 0.05, 0.08);
    m.position.z = THREE.MathUtils.lerp(m.position.z, z + lift, 0.1);
    m.rotation.y = THREE.MathUtils.lerp(m.rotation.y, pointer.x * 0.42 + (on ? -.1 : r), 0.08);
    m.rotation.x = THREE.MathUtils.lerp(m.rotation.x, -pointer.y * 0.22, 0.08);
    m.rotation.z = THREE.MathUtils.lerp(m.rotation.z, 0, 0.1);
    const s = THREE.MathUtils.lerp(m.scale.x, on ? 1.12 : 1, 0.12);
    m.scale.setScalar(s);
  });

  return (
    <group
      ref={ref}
      visible={!opening}
      position={[x, y, z]}
      onPointerOver={(e) => { e.stopPropagation(); onHover(u.id); }}
      onPointerDown={(e) => {
        if (e.pointerType !== "touch" || still || !e.uv) return;
        e.stopPropagation(); ink.point.value.copy(e.uv); over3D.current = true; onHover(u.id);
      }}
      onPointerMove={e => {
        if(still || !e.uv)return;
        const now=performance.now(), gap=now-lastMove.current;
        const speed=gap<100 ? ink.point.value.distanceTo(e.uv)/Math.max(.01,gap/1000) : 0;
        if (speed > .015) ink.direction.value.subVectors(e.uv, ink.point.value).normalize();
        ink.point.value.copy(e.uv);
        over3D.current = true;
        velocity.current = Math.min(.068, .014 + speed * .016);
        lastMove.current = now;
      }}
      onPointerOut={() => { over3D.current = null; onHover(null); }}
      onClick={(e) => { e.stopPropagation(); onPick(u.id); }}
    >
      <mesh>
        <boxGeometry args={[1.45, 2, 0.16]} />
        {[0, 1, 2, 3].map((k) => (
          <meshBasicMaterial key={k} attach={`material-${k}`} color={k === 0 || k === 2 ? "#e9e7e0" : "#cfccc3"} />
        ))}
        <meshBasicMaterial attach="material-4" onBeforeCompile={attachInk} map={texture} />
        <meshBasicMaterial attach="material-5" color="#0c0c0d" />
      </mesh>
    </group>
  );
}

/** Keep every book in frame, whichever arrangement is showing. */
function Fit({ row }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const [w, h] = row ? [12.4, 2.75] : [5.5, 7.2], aspect = size.width / size.height;
    camera.position.z = Math.max(h, w / aspect) / 2 / Math.tan(camera.fov * Math.PI / 360) + .3;
    camera.updateProjectionMatrix();
  }, [camera, size, row]);
  return null;
}

const Books = ({ children }) => children(useThree((s) => s.size.width > 760));

export default function Shards({ hovered, onHover, onPick, readers, openedId }) {
  const [still, setStill] = useState(false);
  const [visible, setVisible] = useState(true);
  const viewport = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(viewport.current);
    return () => observer.disconnect();
  }, []);
  // A lost-and-restored GL context drops uploaded textures; remount so the covers redraw.
  const [epoch, setEpoch] = useState(0);
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    setStill(q.matches);
    const f = (e) => setStill(e.matches);
    q.addEventListener("change", f);
    return () => q.removeEventListener("change", f);
  }, []);

  return (
    <div className="shelf-viewport" ref={viewport}>
      <Canvas
        flat
        className="shards"
        camera={{ position: [0, 0, 5.6], fov: 28 }}
        dpr={[1, 2]}
        frameloop={still || !visible ? "demand" : "always"}
        aria-hidden="true"
        onPointerMissed={() => onHover(null)}
        onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextrestored", () => setEpoch((n) => n + 1))}
        style={{ cursor: hovered ? "pointer" : "grab" }}
      >
        <Books>{(row) => <><Fit row={row} />
        {universes.map((u, i) => (
          <Shard key={`${u.id}-${epoch}`} u={u} i={i} slot={(row ? ROW : STACK)[i]} hovered={hovered} onHover={onHover} onPick={onPick} still={still} readers={readers} opening={openedId === u.id} />
        ))}</>}</Books>
      </Canvas>
    </div>
  );
}
