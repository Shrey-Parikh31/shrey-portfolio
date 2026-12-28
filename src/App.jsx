import { useCallback, useEffect, useRef, useState } from "react";
import Entrance from "./components/Entrance";
import TrackerCursor from "./components/TrackerCursor";
import Navbar from "./components/Navbar";
import CommandPalette from "./components/CommandPalette";
import Hero from "./components/Hero";
import Projects from "./components/Projects";
import ProjectDirectory from "./components/ProjectDirectory";
import Origin from "./components/Origin";
import Skills from "./pages/Skills";
import Contact from "./components/Contact";
import useGround from "./components/useGround";
import { universes } from "./data/content";
import { settleScroll, startSmoothScroll } from "./components/smoothScroll";

// Plays on every load and reload of the page itself. A link to one project, or a reload while reading it, keeps its place instead.
const arrival = performance.getEntriesByType("navigation")[0]?.type;
const anchor = location.hash.slice(1), book = anchor.replace(/^book-/, "");
const onProject = universes.some((u) => u.id === book);
const PLAY = location.pathname === "/" && !onProject && arrival !== "back_forward" && (arrival === "reload" || !anchor) && !matchMedia("(prefers-reduced-motion: reduce)").matches;
if (PLAY) {
  history.scrollRestoration = "manual";
  if (anchor) history.replaceState(null, "", location.pathname + location.search);
}

export default function App() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  // "intro" shows the name, "leaving" runs the swing, "idle" and "landed" are the page itself.
  const [entrance, setEntrance] = useState(PLAY ? "intro" : "idle");
  const entering = entrance === "intro" || entrance === "leaving";
  const title = useRef(null), shell = useRef(null);
  useEffect(() => startSmoothScroll(), []);
  // The browser looks for a link's section before React has drawn it, so go there once it exists.
  useEffect(() => {
    // "manual" marks the shelf a book was opened from, which the browser leaves for us to find again.
    if (PLAY || !anchor || (arrival === "back_forward" && history.scrollRestoration === "auto")) return;
    const onShelf = onProject && anchor !== book;
    (onShelf ? document.querySelector(".book-room") : document.getElementById(anchor))?.scrollIntoView({ behavior: "instant", block: onShelf ? "center" : "start" });
    settleScroll();
    window.dispatchEvent(new Event("portfolio:navigate"));
  }, []);
  useGround(shell);

  const leave = useCallback(() => setEntrance((phase) => (phase === "intro" ? "leaving" : phase)), []);
  const finish = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    history.scrollRestoration = "auto";
    setEntrance("landed");
  }, []);
  useEffect(() => { if (entrance === "landed") title.current?.focus({ preventScroll: true }); }, [entrance]);
  useEffect(() => {
    const onKey = (e) => {
      if (!entering && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPaletteOpen((v) => !v); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [entering]);

  return <>
    <div className="portfolio-shell" ref={shell} data-on="cover">
      <Navbar onOpenPalette={() => setPaletteOpen(true)} />
      {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} />}
      <main>
        <Hero titleRef={title} settled={!entering} />
        <Projects />
        <Origin />
        <section id="skills" className="skills-home" data-ground="paper" aria-labelledby="skills-title">
          <div className="wrap"><h2 id="skills-title">Skills</h2><Skills /></div>
        </section>
        <ProjectDirectory />
        <Contact />
      </main>
    </div>
    <TrackerCursor />
    {entering && <Entrance shell={shell} leaving={entrance === "leaving"} onEnter={leave} onFinish={finish} />}
  </>;
}
