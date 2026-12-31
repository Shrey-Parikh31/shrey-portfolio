import { useEffect, useRef, useState } from "react";
import { profile, universes } from "../data/content";
import { followSection } from "./enterProject";
import "./Navbar.css";

const stops = [
  ["hero", "Start"], ["issues", "Work"], ["blueprint", "Research"],
  ["origin", "Experience"], ["skills", "Skills"], ["all-projects", "All projects"], ["contact", "Contact"],
];

const MAC = /Mac|iPhone|iPad/.test(navigator.platform);

export default function Navbar({ onOpenPalette }) {
  const [active, setActive] = useState("hero");
  const [menu, setMenu] = useState(false);
  const latest = useRef("hero");
  const toggle = useRef(null);
  const header = useRef(null);

  useEffect(() => {
    const projects = universes.map(u => document.getElementById(u.id));
    const route = header.current.querySelector(".route"), links = [...route.querySelectorAll(":scope > a:not(.mobile-resume)")], wide = matchMedia("(min-width: 861px)");
    const pins = [...header.current.querySelectorAll(".work-pins a")];
    const sections = stops.map(([id]) => document.getElementById(id));
    let raf = 0;
    function update() {
      raf = 0;
      const line = Math.min(scrollY, 120);
      const tops = sections.map(section => section.getBoundingClientRect().top);
      let index = 0;
      tops.forEach((top, i) => { if (top <= line) index = i; });
      const nextTop = tops[index + 1];
      const fraction = nextTop > tops[index]
        ? Math.max(0, Math.min(1, (line - tops[index]) / (nextTop - tops[index])))
        : 0;
      // Wide screens: the spider walks from label to label, so its place is measured from them. Phones show only the thread.
      const box = header.current.getBoundingClientRect(), rail = route.getBoundingClientRect();
      const at = (i) => { const link = links[i].getBoundingClientRect(); return link.left + link.width / 2 - box.left; };
      const between = (i, part) => i + 1 < links.length ? at(i) + (at(i + 1) - at(i)) * part : at(i);
      header.current.style.setProperty("--read", wide.matches ? between(index, fraction) / box.width : (index + fraction) / (stops.length - 1));
      const [work, research] = [tops[1], tops[2]];
      const project = projects.findLastIndex(el => el.getBoundingClientRect().top <= line);
      pins.forEach((pin, i) => {
        pin.toggleAttribute("data-current", index === 1 && i === project);
        // Work is stop 1 and Research stop 2, so the ticks fill the gap between them.
        if (wide.matches) pin.style.setProperty("--at", between(1, (projects[i].getBoundingClientRect().top - work) / (research - work)) + box.left - rail.left + "px");
      });
      const id = stops[index][0];
      if (latest.current === id) return;
      latest.current = id;
      setActive(id);
    }
    function schedule() { if (!raf) raf = requestAnimationFrame(update); }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body); observer.observe(links[0]); // the labels change width when the font arrives
    return () => { cancelAnimationFrame(raf); observer.disconnect(); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); };
  }, []);
  useEffect(() => {
    if (!menu) return;
    const dismiss = e => { if (!header.current.contains(e.target)) setMenu(false); };
    const escape = e => { if (e.key === "Escape") { setMenu(false); toggle.current.focus(); } };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", dismiss); document.removeEventListener("focusin", dismiss); document.removeEventListener("keydown", escape); };
  }, [menu]);

  const current = stops.find(([id]) => id === active)[1];
  return <header className="navbar" ref={header}>
    <span className="route-track" aria-hidden="true"><i/></span>
    <div className="navbar-inner">
      <a className="brand" href="#hero" onClick={followSection} aria-label="Back to top">Shrey Parikh</a>
      <button className="route-toggle" ref={toggle} aria-controls="journey" aria-expanded={menu} onClick={() => setMenu(!menu)}>
        <img src="/tracer.svg" alt=""/>{current}<span aria-hidden="true">{menu ? "−" : "+"}</span>
      </button>
      <nav className={`route ${menu ? "route-open" : ""}`} aria-label="Section tracker" id="journey">
        {stops.map(([id,label]) => <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined} onClick={event => { setMenu(false); followSection(event); }}>
          <span className="route-node" aria-hidden="true"/>{label}</a>)}
        <a className="mobile-resume" href={profile.resume} target="_blank" rel="noopener noreferrer">Resume</a>
        <div className="work-pins" role="group" aria-label="Featured projects">
          {universes.map(u => <a key={u.id} href={"#" + u.id} onClick={followSection} aria-label={"Jump to " + u.project}>
            <span>{u.project}</span>
          </a>)}
        </div>
      </nav>
      <a className="resume-link" href={profile.resume} target="_blank" rel="noopener noreferrer">Resume</a>
      <button className="nav-search" onClick={onOpenPalette} aria-keyshortcuts="Meta+K Control+K">
        <span>Search</span><kbd>{MAC ? "⌘" : "Ctrl"}</kbd><kbd>K</kbd>
      </button>
    </div>
  </header>;
}
