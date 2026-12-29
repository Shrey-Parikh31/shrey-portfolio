import { useEffect, useState } from "react";
import { caseStudy, research, universes, work } from "../data/content";
import replay from "../data/replay.json";
import InkSurface from "./InkSurface";
import Notes from "./Notes";
import Copy from "./Copy";
import Pull from "./Pull";
import Clot from "./Clot";
import Decoder from "./Decoder";
import Drive from "./Drive";
import Spectrum from "./Spectrum";
import Plugins from "./Plugins";
import Rush from "./Rush";
import "./Projects.css";

const ROLES = ["student", "staff", "admin"];
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Characters of `text` typed so far; the whole answer lands in about 0.7s, or at once with motion off. */
function useTyped(text) {
  const [n, setN] = useState(() => (reduced() ? text.length : 0));
  useEffect(() => {
    if (reduced()) return setN(text.length);
    setN(0);
    const step = Math.max(1, Math.ceil(text.length / 45));
    const id = setInterval(() => setN((v) => (v + step < text.length ? v + step : (clearInterval(id), text.length))), 16);
    return () => clearInterval(id);
  }, [text]);
  return n;
}

/** One project: what it is on the left, the thing itself on the right, the measurements underneath. */
function Project({ id, ground, title, children, what, more, links, stats, note }) {
  // Research has a section but no book on the shelf.
  const book = universes.find((u) => u.id === id), u = book ?? { id, project: title };
  return <section id={u.id} className={`project project-${ground}`} data-ground={ground} aria-labelledby={`${u.id}-h`}>
    <div className="wrap project-grid">
      <div className="project-text">
        <h2 id={`${u.id}-h`}>{u.project}</h2>
        <p className="project-what">{what}</p>
        <p className="project-more">{more}</p>
        <ul className="project-links">
          {links.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a></li>)}
          {book && <li><a className="project-back" onClick={event => {
            if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
            event.preventDefault();
            history.pushState({shelfBook:id}, "", "#book-" + id);
            window.dispatchEvent(new CustomEvent("portfolio:return", {detail:id}));
          }} href={`#book-${u.id}`}>Back to the shelf</a></li>}
          <li><Copy value={new URL("#"+id, location.href).href} label={"Copy link to "+u.project}>Copy link</Copy></li>
        </ul>
        <Notes id={id} />
      </div>
      <div className="project-proof"><Pull>{children}</Pull></div>
    </div>
    {/* Outside the grid, so the text that holds still beside the demo can never slide over these. */}
    {(stats || note) && <div className="wrap project-after">
      {stats && <dl className="project-stats">{stats.map((s) => <div key={s.label}><dt>{s.value}</dt><dd>{s.label}</dd></div>)}</dl>}
      {note}
    </div>}
  </section>;
}

function Refusal() {
  const [qi, setQi] = useState(1);
  const [role, setRole] = useState("student");

  // 1, 2 and 3 switch role while focus is inside the demo, and nowhere else on the page.
  const onKey = (e) => {
    const picked = ROLES[Number(e.key) - 1];
    if (picked && !e.ctrlKey && !e.metaKey && !e.altKey) setRole(picked);
  };

  const { q, roles } = replay[qi];
  const a = roles[role];
  const withheld = a.outcome === "restricted";
  const level = a.passage.match(/classified '(\w+)'/)?.[1];
  const n = useTyped(a.passage);

  return (
    <figure className="file" onKeyDown={onKey}>
      <figcaption>
        Real output, recorded 14 Nov 2026 over a made-up university handbook.{" "}
        <a href="https://kb-zv5i45k6sq-uc.a.run.app" target="_blank" rel="noopener noreferrer">Run it live</a>
      </figcaption>
      <div className="file-pick" role="group" aria-label="Question">
        {replay.map((r, i) => (
          <button key={r.label} aria-pressed={i === qi} onClick={() => setQi(i)}>{r.label}</button>
        ))}
      </div>
      <p className="file-q">{q}</p>
      <div className="file-roles" role="group" aria-label="Ask as">
        {ROLES.map((r, i) => (
          <button key={r} aria-pressed={r === role} onClick={() => setRole(r)}>
            <kbd>{i + 1}</kbd> {r}
          </button>
        ))}
      </div>
      <div className={`file-ans ${withheld ? "withheld" : ""}`}>
        <p className="file-tag">{withheld ? `withheld: ${level}` : "answered"}</p>
        {withheld && (
          <div className="file-bars" data-print="" aria-hidden="true">
            <i /><i /><i />
          </div>
        )}
        {/* Untyped text keeps its space, invisible, so the file never jumps in height. */}
        <p className="file-text" aria-hidden="true">
          {a.passage.slice(0, n)}
          <span>{a.passage.slice(n)}</span>
        </p>
        <p className="sr-only" aria-live="polite">
          As {role}: {withheld ? "withheld" : "answered"}. {a.passage}
        </p>
        <p className="file-trace">
          {withheld
            ? `The clearance filter ran before ranking. Only the label "${level}" crossed the line.`
            : `Source: ${a.source}, similarity ${a.score}.`}
        </p>
      </div>
      <details className="proof-extra">
        <summary>Compare all three roles</summary>
        <dl className="file-compare">{ROLES.map((r) => {
          const { outcome, source, passage } = roles[r], shut = outcome === "restricted";
          return <div key={r} data-shut={shut || undefined}><dt>{r}</dt><dd><b>{shut ? "Withheld" : "Answered"}</b><span>{shut ? "No filename, title or text" : source}</span><p>{passage.split(/(?<=[.:])\s/)[0]}</p></dd></div>;
        })}</dl>
      </details>
    </figure>
  );
}

// The exchange recorded in the project's README, run over its sample documents.
const CLASS = [
  { who: "Student", files: ["math-syllabus.txt"], says: "The documents don’t include that." },
  { who: "Teacher", files: ["math-syllabus.txt", "math-staff-notes.txt"], says: "Class average 74%, lowest 41%." },
];
function Classroom() {
  const [as, setAs] = useState(0);
  return <figure className="classroom">
    <div data-print=""><InkSurface image="/classroom.jpg" width={1680} height={1140} label="The assistant’s home page, with a card for each of its 12 subjects" /></div>
    <div className="class-ask">
      <div className="pills" role="group" aria-label="Ask as">{CLASS.map(({ who }, i) => <button key={who} aria-pressed={i === as} onClick={() => setAs(i)}>{who}</button>)}</div>
      <p className="class-q">What was the class average?</p>
      <ul aria-label="Files searched">{CLASS[1].files.map((file) => { const open = CLASS[as].files.includes(file); return <li key={file} data-shut={!open || undefined}><code>{file}</code><span>{open ? "Searched" : "Never opened"}</span></li>; })}</ul>
      <p className="class-a" role="status">{CLASS[as].says}</p>
    </div>
    <figcaption>The same question, asked twice over the project’s sample files. The student’s answer isn’t a refusal. It is all their files can say.</figcaption>
  </figure>;
}

function CaseFile() {
  return (
    <details className="case">
      <summary>Open the case file: {caseStudy.title.toLowerCase()}</summary>
      <p className="case-sub">{caseStudy.subtitle}</p>
      <dl className="case-metrics">
        {caseStudy.metrics.map((m) => (
          <div key={m.label}>
            <dt>{m.value}</dt>
            <dd>{m.label}</dd>
          </div>
        ))}
      </dl>
      <p className="case-note">{caseStudy.metricsNote}</p>
      {caseStudy.sections.map((s) => (
        <section key={s.heading}>
          <h3>{s.heading}</h3>
          {s.body.map((p, i) => <p key={i}>{p}</p>)}
        </section>
      ))}
    </details>
  );
}

function Spheres() {
  const [on, setOn] = useState(null);
  const layers = [
    { id: "shell 2", r: 150, note: "The outer shell, added for the three layer model. Its size is tuned to reach a target resonance." },
    { id: "shell 1", r: 104, note: "The inner shell: the gold coating in the two layer model." },
    { id: "core", r: 58, note: "The silica core. It keeps one size while the layers around it change." },
  ];
  return (
    <figure className="spheres">
      <svg viewBox="0 0 420 340" role="img" aria-label="A multi-layered sphere: a fixed core inside two tuned shells">
        {layers.map((l) => (
          <circle
            key={l.id}
            cx="170"
            cy="170"
            r={l.r}
            className={on === l.id ? "on" : ""}
            onPointerEnter={() => setOn(l.id)}
            onClick={() => setOn(l.id)}
          />
        ))}
        {layers.map((l, i) => (
          <g key={l.id} className={on === l.id ? "on" : ""}>
            <line x1={170 + l.r * 0.71} y1={170 - l.r * 0.71} x2="330" y2={44 + i * 40} />
            <text x="336" y={48 + i * 40}>{l.id}</text>
          </g>
        ))}
      </svg>
      <div className="pills" role="group" aria-label="Layer">
        {layers.map((l) => (
          <button key={l.id} aria-pressed={on === l.id} onClick={() => setOn(l.id)}>{l.id}</button>
        ))}
      </div>
      <figcaption aria-live="polite">{on ? layers.find((l) => l.id === on).note : "Pick a layer to see its part in the model."}</figcaption>
    </figure>
  );
}

export default function Projects() {
  const [rbac, classroom, drive, plugins, optic, teg, stagerush] = work;
  const fields = (p) => ({ what: p.what, more: p.story.text, links: p.links, stats: p.stats });
  return <div id="work">
    <Project id="redacted-city" ground="file" {...fields(rbac)} note={<CaseFile />}><Refusal /></Project>
    <Project id="stagerush" ground="stage" {...fields(stagerush)} note={<p className="project-note">It has only run on one laptop. Real text messages come before it goes online.</p>}><Rush /></Project>
    <Project id="margin-notes" ground="notes" {...fields(classroom)} stats={null}>
      <Classroom />
    </Project>
    <Project id="last-bit" ground="firmware" {...fields(optic)}><Decoder /></Project>
    <Project id="top-speed" ground="road" {...fields(drive)}><Drive /></Project>
    <Project id="plugins" ground="plugin" {...fields(plugins)}><Plugins /></Project>
    <Project id="clot-curve" ground="clinic" {...fields(teg)} note={<p className="project-note">Senior capstone, 2026 to 2027. Team of four.</p>}><Clot /></Project>
    <Project id="blueprint" ground="optics" title="Photonics Inverse Design" what={research.title} more={research.abstract}
      links={[{ label: "Research code", href: "https://github.com/Shrey-Parikh31/photonics-inverse-design" }]}
      note={<p className="project-note">{research.role}, advised by {research.advisor}. {research.honors.join(". ")}.</p>}>
      <Spectrum /><Spheres />
    </Project>
  </div>;
}
