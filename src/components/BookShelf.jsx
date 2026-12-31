import { Component, lazy, Suspense, useEffect, useRef, useState } from "react";
import { calm, onCalm } from "./motion";
import { universes } from "../data/content";
import InkSurface from "./InkSurface";

const Shards = lazy(() => import("./Shards"));

class ShelfBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function CoverCanvas({ universe }) {
  return <InkSurface universe={universe}/>;
}

/** Nothing hovers on a touch screen, so each time the shelf comes into view its books wake one after another. A finger ends it. */
function useTurns(room, ready, setHovered) {
  useEffect(() => {
    if (!ready || !matchMedia("(hover: none)").matches) return;
    let timer = 0, on = null;
    const stop = () => { const was = on; clearTimeout(timer); on = null; if (was) setHovered((now) => (now === was ? null : now)); };
    const next = (i) => {
      if (calm()) return stop();
      on = universes[i]?.id ?? null; setHovered(on);
      if (on) timer = setTimeout(next, 1150, i + 1);
    };
    const seen = new IntersectionObserver(([entry]) => { stop(); if (entry.isIntersecting && !calm()) timer = setTimeout(next, 450, 0); }, { threshold: .7 });
    const el = room.current;
    seen.observe(el); el.addEventListener("pointerdown", stop, true);
    const off = onCalm(() => { if (calm()) stop(); });
    return () => { off(); stop(); seen.disconnect(); el.removeEventListener("pointerdown", stop, true); };
  }, [room, ready, setHovered]);
}

export default function BookShelf({ allow3D, hovered, setHovered, onPick, readers, openedId }) {
  const [ready, setReady] = useState(false), room = useRef(null);
  useTurns(room, ready, setHovered);
  useEffect(() => {
    if (!allow3D || ready) return;
    let active = true;
    async function prepare() {
      try {
        await document.fonts.load("590 54px Archivo");
        const gl = document.createElement("canvas").getContext("webgl2");
        if (!gl) return;
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        if (active) setReady(true);
      } catch { /* Flat covers are already interactive. */ }
    }
    prepare();
    return () => { active = false; };
  }, [allow3D, ready]);

  const flat = <div className="flat-library">
    {universes.map(u => <button key={u.id} data-flat={u.id}
      aria-label={`Open ${u.project}`} style={{visibility: openedId === u.id ? "hidden" : undefined}}
      onPointerEnter={() => setHovered(u.id)} onPointerLeave={() => setHovered(null)}
      onFocus={() => setHovered(u.id)} onBlur={() => setHovered(null)}
      onClick={e => onPick(u.id, e.currentTarget.getBoundingClientRect())}><CoverCanvas universe={u}/></button>)}
  </div>;

  return <div className="book-room" ref={room} data-over-book={Boolean(hovered)} aria-label="Interactive project books">
    <div className="shelf-canvas">
      {ready ? <ShelfBoundary fallback={flat}><Suspense fallback={flat}>
        <Shards hovered={hovered} onHover={setHovered} onPick={onPick} readers={readers} openedId={openedId}/>
      </Suspense></ShelfBoundary> : flat}
    </div>
  </div>;
}
