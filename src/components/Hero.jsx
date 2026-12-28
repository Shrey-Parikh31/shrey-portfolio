import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import BookShelf from "./BookShelf";
import BookOpening from "./BookOpening";
import enterProject, { followSection } from "./enterProject";
import { settleScroll } from "./smoothScroll";
import { stage } from "./stage";
import { profile, universes } from "../data/content";
import Webs from "./Webs";
import "./Hero.css";

const Figure = lazy(() => import("./Figure"));
const canRender = (() => {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(gl);
  } catch { return false; }
})();
if (!canRender) stage.expected = false;
const still = <div className="figure-static" aria-hidden="true" />;
class Quiet extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { stage.expected = false; }
  render() { return this.state.failed ? still : this.props.children; }
}

export default function Hero({ titleRef, settled }) {
  const opening = useRef(null);
  const [hovered, setHovered] = useState(null);
  const [shot, setShot] = useState(null);
  const readers = useRef(new Map());
  const place = useCallback((id) => readers.current.get(id)?.() ?? document.querySelector(`[data-flat="${id}"]`)?.getBoundingClientRect(), []);

  // As the shelf slides over the cover, the name parts around him.
  useEffect(() => {
    const el = opening.current;
    let frame = 0;
    const update = () => { frame = 0; el.style.setProperty("--p", Math.min(1, Math.max(0, -el.getBoundingClientRect().top / innerHeight)).toFixed(4)); };
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", queue); };
  }, []);
  useEffect(() => {
    /** Back to the book a project came from: by its link, or by the browser's Back button. */
    function restore(event) {
      const id = event.detail || event.state?.shelfBook, index = universes.findIndex((u) => u.id === id);
      if (index < 0) {
        setShot(null);
        const target = location.hash.slice(1);
        if (universes.some((u) => u.id === target)) requestAnimationFrame(() => enterProject(target));
        return;
      }
      const reveal = () => {
        document.querySelector(".book-room").scrollIntoView({ behavior: "instant", block: "center" });
        settleScroll();
        window.dispatchEvent(new Event("portfolio:navigate"));
        document.getElementById("book-" + id)?.focus({ preventScroll: true });
      };
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setShot(null); reveal(); return; }
      setShot({ index, reverse: true, reveal, read: () => place(id) });
    }
    window.addEventListener("popstate", restore);
    window.addEventListener("portfolio:return", restore);
    return () => { window.removeEventListener("popstate", restore); window.removeEventListener("portfolio:return", restore); };
  }, [place]);

  const done = useCallback(() => setShot(null), []);
  const pick = (id, fallback) => {
    if (shot) return;
    // Coming back here is our move to draw, so the browser must not jump first. The project's own entry keeps its place as usual.
    history.scrollRestoration = "manual";
    history.replaceState({ ...history.state, shelfBook: id }, "", "#book-" + id);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return enterProject(id);
    const onShelf = place(id), visible = onShelf && onShelf.top > 40 && onShelf.bottom < innerHeight + 40;
    const rect = visible ? onShelf : fallback || onShelf;
    if (!rect) return enterProject(id);
    setShot({ index: universes.findIndex((u) => u.id === id), rect, lit: hovered === id });
  };

  return <div className="opening" ref={opening}>
    <section id="hero" className="cover" data-ground="cover">
      <h1 ref={titleRef} tabIndex={-1}><span>Shrey</span> <span>Parikh</span></h1>
      {canRender ? <Quiet><Suspense fallback={null}><Figure /></Suspense></Quiet> : still}
      <Webs settled={settled} />
      <div className="cover-foot">
        <p>Software engineer.<br />Penn State Harrisburg, Computer Science.<br />Graduating May 2027.<br />Open to new-grad roles.</p>
        <div className="cover-actions">
          <a className="btn btn-primary" href="#issues" onClick={followSection}>Selected work</a>
          <a className="btn" href={`mailto:${profile.email}`}>Email me</a>
        </div>
      </div>
    </section>

    <section className="shelf" id="issues" data-ground="shelf" aria-labelledby="shelf-title">
      <header className="wrap shelf-head">
        <h2 id="shelf-title">Selected work</h2>
        <a href="#all-projects" onClick={followSection}>All projects</a>
      </header>
      <BookShelf allow3D={settled} hovered={hovered} setHovered={setHovered} onPick={pick} readers={readers} openedId={shot && universes[shot.index].id} />
      <ul className="wrap shelf-index">{universes.map((u) => <li key={u.id} data-lit={hovered === u.id || undefined}>
        <a id={`book-${u.id}`} href={`#${u.id}`}
          onPointerEnter={() => setHovered(u.id)} onPointerLeave={() => setHovered(null)} onFocus={() => setHovered(u.id)} onBlur={() => setHovered(null)}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            pick(u.id, event.currentTarget.getBoundingClientRect());
          }}><strong>{u.project}</strong><span>{u.name}</span></a>
        {u.code && <a className="shelf-code" href={u.code} target="_blank" rel="noopener noreferrer" aria-label={`${u.project} code on GitHub`}>GitHub</a>}
      </li>)}</ul>
    </section>
    {shot && <BookOpening shot={shot} universe={universes[shot.index]} onDone={done} />}
  </div>;
}
