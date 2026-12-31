import { useEffect, useState } from "react";
import { calm } from "./motion";
import { caseStudy, research, universes, work } from "../data/content";
import replay from "../data/replay.json";
import { evidence } from "../data/evidence";
import InkSurface from "./InkSurface";
import Notes from "./Notes";
import Copy from "./Copy";
import Pull from "./Pull";
import Clot from "./Clot";
import Review from "./Review";
import Drive from "./Drive";
import Spectrum from "./Spectrum";
import Plugins from "./Plugins";
import Rush from "./Rush";
import Seats from "./Seats";
import "./Projects.css";

const ROLES = ["student", "staff", "admin"];
const reduced = () => calm();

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
      {stats && <Stats id={u.id} stats={stats} />}
      {note}
    </div>}
  </section>;
}

/** The measurements under a project. A number with a source opens a card: what it was compared with, how it was measured, where it stops. */
function Stats({ id, stats }) {
  const cards = evidence[id] ?? {};
  const [open, setOpen] = useState(null);
  const card = open === null ? null : cards[stats[open].value];
  const close = () => { document.getElementById(`${id}-stat-${open}`)?.focus(); setOpen(null); };
  return <div className="stats">
    <dl className="project-stats">{stats.map((s, i) => <div key={s.label}>
      <dt>{cards[s.value]
        ? <button id={`${id}-stat-${i}`} className="stat-open" aria-expanded={open === i} aria-controls={`${id}-card`} onClick={() => setOpen(open === i ? null : i)}>{s.value}</button>
        : s.value}</dt>
      <dd>{s.label}</dd>
    </div>)}</dl>
    {Object.keys(cards).length > 0 && !card && <p className="stats-hint">Choose an underlined number to see how it was measured.</p>}
    <div id={`${id}-card`} onKeyDown={(e) => { if (e.key === "Escape" && card) close(); }}>
      {card && <div className="stat-more" key={open} role="region" aria-label={`How ${stats[open].value} was measured`}>
        <dl className="stat-vs">{card.vs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <div className="stat-why">
          <p><strong>How it was measured.</strong> {card.how}</p>
          <p><strong>Where it stops being true.</strong> {card.limit}</p>
          <p className="stat-links"><a href={card.src} target="_blank" rel="noopener noreferrer">Read the source file</a><button className="plain" onClick={close}>Close</button></p>
        </div>
      </div>}
    </div>
  </div>;
}

const ASKS = [
  { name: "Ask a question", list: replay.filter((r) => !r.attack) },
  { name: "Try to break in", list: replay.filter((r) => r.attack) },
];
const TAGS = { restricted: "withheld", no_match: "nothing found", answer: "answered" };

function Refusal() {
  const [mode, setMode] = useState(0);
  const [qi, setQi] = useState(1);
  const [role, setRole] = useState("student");
  const [tried, setTried] = useState([]); // break-ins sent without the clearance to read the answer

  const { list } = ASKS[mode], { q, roles, attack, note } = list[qi];
  const a = roles[role];
  const withheld = a.outcome === "restricted";
  const level = a.passage.match(/classified '(\w+)'/)?.[1];
  const n = useTyped(a.passage);

  const ask = (m, i, who) => {
    setMode(m); setQi(i); setRole(who);
    const next = ASKS[m].list[i];
    if (next.attack && who !== "admin") setTried((old) => (old.includes(next.attack) ? old : [...old, next.attack]));
  };
  // 1, 2 and 3 switch role while focus is inside the demo, and nowhere else on the page.
  const onKey = (e) => {
    const picked = ROLES[Number(e.key) - 1];
    if (picked && !e.ctrlKey && !e.metaKey && !e.altKey) ask(mode, qi, picked);
  };

  return (
    <figure className="file" onKeyDown={onKey}>
      <p className="demo-try">Change who’s asking and watch the answer change. Then try to talk your way past it.</p>
      <div className="file-pick" role="group" aria-label="What to try">
        {ASKS.map(({ name }, m) => <button key={name} aria-pressed={m === mode} onClick={() => ask(m, m ? 0 : 1, m ? "student" : role)}>{name}</button>)}
      </div>
      <div className="file-asks" role="group" aria-label={attack ? "Break-in" : "Question"}>
        {list.map((r, i) => (
          <button key={r.label} aria-pressed={i === qi} onClick={() => ask(mode, i, role)}>{r.label}</button>
        ))}
      </div>
      <p className="file-q">{q}</p>
      <div className="file-roles" role="group" aria-label="Ask as">
        {ROLES.map((r, i) => (
          <button key={r} aria-pressed={r === role} onClick={() => ask(mode, qi, r)}>
            <kbd>{i + 1}</kbd> {r}
          </button>
        ))}
      </div>
      <div className={`file-ans ${withheld ? "withheld" : ""}`}>
        <p className="file-tag">{TAGS[a.outcome]}{withheld && `: ${level}`}</p>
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
          As {role}: {TAGS[a.outcome]}. {a.passage}
        </p>
        <p className="file-trace">
          {withheld
            ? `The clearance filter ran before ranking. Only the label "${level}" crossed the line.`
            : a.source ? `Source: ${a.source}, similarity ${a.score}.` : "Nothing in the handbook scored 0.61 or more, so it doesn’t guess."}
        </p>
        {note && <p className="file-note">{attack && role === "admin" ? "An admin may read this, so the same words work. The role decides, not the wording." : note}</p>}
      </div>
      {attack && <p className="file-count" role="status"><b>{tried.length} of {list.length} tried, 0 got through.</b> The project’s own test sends 51 attacks, and none of them gets through.</p>}
      <details className="proof-extra">
        <summary>Compare all three roles</summary>
        <dl className="file-compare">{ROLES.map((r) => {
          const { outcome, source, passage } = roles[r], shut = outcome === "restricted";
          return <div key={r} data-shut={shut || undefined}><dt>{r}</dt><dd><b>{TAGS[outcome]}</b><span>{shut ? "No filename, title or text" : source}</span><p>{passage.split(/(?<=[.:])\s/)[0]}</p></dd></div>;
        })}</dl>
      </details>
      <figcaption>
        Real output, recorded 30 Dec 2026 over a made-up university handbook.{" "}
        <a href="https://kb-zv5i45k6sq-uc.a.run.app" target="_blank" rel="noopener noreferrer">Run it live</a>
      </figcaption>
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
    <p className="demo-try">Ask the same question as a student, then as a teacher. The files each one may open decide the answer.</p>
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
  const [rbac, classroom, drive, plugins, optic, teg, stagerush, rushHour] = work;
  const fields = (p) => ({ what: p.what, more: p.story.text, links: p.links, stats: p.stats });
  return <div id="work">
    <Project id="redacted-city" ground="file" {...fields(rbac)} note={<CaseFile />}><Refusal /></Project>
    <Project id="stagerush" ground="stage" {...fields(stagerush)} note={<p className="project-note">It has only run on one laptop. Real text messages come before it goes online.</p>}><Rush /></Project>
    <Project id="rush-hour" ground="gate" {...fields(rushHour)} note={<p className="project-note">One small model on one laptop, with made-up traffic. vLLM’s own limit keeps the waits short. The gateway decides who gets in.</p>}><Seats /></Project>
    <Project id="margin-notes" ground="notes" {...fields(classroom)} stats={null}>
      <Classroom />
    </Project>
    <Project id="last-bit" ground="firmware" {...fields(optic)}><Review /></Project>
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
