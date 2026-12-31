import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { calm } from "./motion";
import BookShelf from "./BookShelf";
import BookOpening from "./BookOpening";
import enterProject, { followSection } from "./enterProject";
import { settleScroll } from "./smoothScroll";
import { coverLines, profile, universes } from "../data/content";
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
const still = <div className="figure-static" aria-hidden="true" />;
// With motion, the cover waits for Miles to swing aside before the name closes up and the words come in.
const SWINGS = canRender && !calm();
const settle = () => { const cover = document.getElementById("hero"); if (cover && cover.dataset.stage !== "swing") cover.dataset.stage = "set"; };
class Quiet extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { settle(); }
  render() { return this.state.failed ? still : this.props.children; }
}

export default function Hero() {
  const [hovered, setHovered] = useState(null);
  const [shot, setShot] = useState(null);
  const readers = useRef(new Map());
  const name = useRef(null);
  useEffect(() => {
    // How far "Parikh" sits from its place, while it waits at the right edge for him to swing past.
    const measure = () => {
      const h1 = name.current, last = h1.lastElementChild;
      h1.style.setProperty("--apart", innerWidth < 900 ? "0px" : `${h1.clientWidth - last.offsetLeft - last.offsetWidth}px`);
    };
    measure();
    addEventListener("resize", measure);
    // If the model never arrives, show the cover anyway.
    const late = SWINGS && setTimeout(settle, 4500);
    return () => { removeEventListener("resize", measure); clearTimeout(late); };
  }, []);
  const place = useCallback((id) => readers.current.get(id)?.() ?? document.querySelector(`[data-flat="${id}"]`)?.getBoundingClientRect(), []);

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
      if (calm()) { setShot(null); reveal(); return; }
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
    if (calm()) return enterProject(id);
    const onShelf = place(id), visible = onShelf && onShelf.top > 40 && onShelf.bottom < innerHeight + 40;
    const rect = visible ? onShelf : fallback || onShelf;
    if (!rect) return enterProject(id);
    setShot({ index: universes.findIndex((u) => u.id === id), rect, lit: hovered === id });
  };

  return <div className="opening">
    <section id="hero" className="cover" data-ground="cover" data-stage={SWINGS ? "hold" : undefined}>
      <h1 ref={name} tabIndex={-1}><span>Shrey</span> <span>Parikh</span></h1>
      {canRender ? <Quiet><Suspense fallback={null}><Figure /></Suspense></Quiet> : still}
      <Webs settled />
      <div className="cover-foot">
        <div className="cover-intro">
          <p className="cover-claim">{profile.claim}</p>
          <p className="cover-meta">Computer Science at Penn State Harrisburg, graduating May 2027. Open to new-grad roles, including forward deployed engineering.</p>
        </div>
        <ul className="cover-lines" aria-label="Three projects">{coverLines.map((line) => <li key={line.id}>
          <a href={`#${line.id}`} onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            pick(line.id, event.currentTarget.getBoundingClientRect());
          }}>
            <span className="cover-line-name"><strong>{line.project}</strong>{line.what}</span>
            <span className="cover-line-proof"><b>{line.value}</b>{line.label}</span>
          </a>
        </li>)}</ul>
        <div className="cover-actions">
          <a className="btn btn-primary" href="#issues" onClick={followSection}>See all work</a>
          <a className="btn" href={profile.resume} target="_blank" rel="noopener noreferrer">Resume</a>
          <a className="plain" href={`mailto:${profile.email}`}>Email</a>
          <a className="plain" href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a className="plain" href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        </div>
      </div>
    </section>

    <section className="shelf" id="issues" data-ground="shelf" aria-labelledby="shelf-title">
      <header className="wrap shelf-head">
        <h2 id="shelf-title">Selected work</h2>
        <a href="#all-projects" onClick={followSection}>All projects</a>
      </header>
      <BookShelf allow3D hovered={hovered} setHovered={setHovered} onPick={pick} readers={readers} openedId={shot && universes[shot.index].id} />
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
