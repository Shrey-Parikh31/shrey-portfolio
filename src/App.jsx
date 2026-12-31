import { useEffect, useRef, useState } from "react";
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

// A link to one project, or a reload while reading it, keeps its place.
const arrival = performance.getEntriesByType("navigation")[0]?.type;
const anchor = location.hash.slice(1), book = anchor.replace(/^book-/, "");
const onProject = universes.some((u) => u.id === book);

export default function App() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const shell = useRef(null);
  useEffect(() => startSmoothScroll(), []);
  // The browser looks for a link's section before React has drawn it, so go there once it exists.
  useEffect(() => {
    // "manual" marks the shelf a book was opened from, which the browser leaves for us to find again.
    if (!anchor || (arrival === "back_forward" && history.scrollRestoration === "auto")) return;
    const onShelf = onProject && anchor !== book;
    (onShelf ? document.querySelector(".book-room") : document.getElementById(anchor))?.scrollIntoView({ behavior: "instant", block: onShelf ? "center" : "start" });
    settleScroll();
    window.dispatchEvent(new Event("portfolio:navigate"));
  }, []);
  useGround(shell);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPaletteOpen((v) => !v); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return <>
    <div className="portfolio-shell" ref={shell} data-on="cover">
      <Navbar onOpenPalette={() => setPaletteOpen(true)} />
      {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} />}
      <main>
        <Hero />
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
  </>;
}
