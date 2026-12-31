import { useEffect, useRef, useState } from "react";
import enterProject from "./enterProject";
import { profile } from "../data/content";
import { keywords, matches } from "../data/search";
import { directory } from "../data/directory";
import { holdScroll } from "./smoothScroll";
import "./CommandPalette.css";
import { isPaused, setPaused } from "./motion";

const out = (href) => () => window.open(href, "_blank", "noopener");
const COMMANDS = [
  ...[["hero", "Start"], ["issues", "Selected work"], ["blueprint", "Research"], ["origin", "Experience"], ["skills", "Skills"], ["all-projects", "All projects"], ["contact", "Get in touch"]]
    .map(([id, label]) => ({ group: "Go to", label, hint: "", run: () => enterProject(id) })),
  { group: "Links", label: "Copy email", hint: profile.email, run: async () => {
    try { await navigator.clipboard.writeText(profile.email); }
    catch { enterProject("contact"); }
  } },
  { group: "Settings", label: "Pause or play motion", hint: "", more: "stop animation still reduce", run: () => setPaused(!isPaused()) },
  { group: "Links", label: "Resume", hint: "PDF", more: "cv curriculum vitae", run: out(profile.resume) },
  { group: "Links", label: "LinkedIn", hint: "Opens a new tab", run: out(profile.linkedin) },
  { group: "Links", label: "GitHub", hint: "Opens a new tab", run: out(profile.github) },
  ...directory.flatMap((g) => g.projects.map((p) => ({
    group: "Projects", label: p.title, hint: p.tools, more: keywords(p, g.group),
    run: p.section ? () => enterProject(p.section) : p.live || p.code ? out(p.live || p.code) : () => {
      enterProject("all-projects");
      window.dispatchEvent(new CustomEvent("portfolio:find", { detail: p.title }));
    },
  }))),
];

export default function CommandPalette({ onClose }) {
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const came = useRef(document.activeElement);
  const found = COMMANDS.filter((c) => matches(query, [c.label, c.hint, c.more, c.group].join(" ")));

  useEffect(() => { document.getElementById(`cmd-${at}`)?.scrollIntoView({ block: "nearest" }); }, [at]);
  useEffect(() => { holdScroll(true); return () => holdScroll(false); }, []);
  const run = (command) => { if (!command) return; onClose(); command.run(); };
  const leave = () => { onClose(); came.current?.focus?.({ preventScroll: true }); };
  const keys = (e) => {
    if (e.key === "Escape") leave();
    else if (e.key === "Enter") run(found[at]);
    else if (e.key === "ArrowDown") setAt((i) => (i + 1) % Math.max(1, found.length));
    else if (e.key === "ArrowUp") setAt((i) => (i - 1 + found.length) % Math.max(1, found.length));
    else if (e.key !== "Tab") return; // The field is the only stop; the arrows move through the list.
    e.preventDefault();
  };

  return <div className="cmdk-overlay" onPointerDown={(e) => { if (e.target === e.currentTarget) leave(); }}>
    <div className="cmdk-box" role="dialog" aria-modal="true" aria-label="Search this site">
      <div className="cmdk-field">
        <input autoFocus value={query} onChange={(e) => { setQuery(e.target.value); setAt(0); }} onKeyDown={keys} role="combobox" aria-expanded="true" aria-controls="cmd-list" aria-autocomplete="list"
          aria-activedescendant={found.length ? `cmd-${at}` : undefined} aria-label="Search projects, sections and links" placeholder="Search projects, sections and links" spellCheck={false} />
        <button onClick={leave}>Esc</button>
      </div>
      <ul id="cmd-list" role="listbox" aria-label="Results" data-lenis-prevent>
        {found.map((c, i) => <li key={c.group + c.label} id={`cmd-${i}`} role="option" aria-selected={i === at} data-first={c.group !== found[i - 1]?.group ? c.group : undefined}
          onPointerMove={() => setAt(i)} onClick={() => run(c)}><span>{c.label}</span><span>{c.hint}</span></li>)}
      </ul>
      {!found.length && <p role="status">Nothing matches “{query}”. Try a language, like Python.</p>}
    </div>
  </div>;
}
