import { keywords, matches } from "../data/search";
import { useEffect, useState } from "react";
import { directory } from "../data/directory";
import { followSection } from "./enterProject";
import "./ProjectDirectory.css";

const ALL = "All", FIRST = 6;
const total = directory.reduce((n, g) => n + g.projects.length, 0);

export default function ProjectDirectory({ page = false }) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState(ALL);
  const [expanded, setExpanded] = useState(page || location.hash === "#all-projects");
  useEffect(() => {
    const reveal = () => { if (location.hash === "#all-projects") setExpanded(true); };
    const find = event => { setExpanded(true); setGroup(ALL); setQuery(event.detail); };
    window.addEventListener("hashchange", reveal);
    window.addEventListener("portfolio:navigate", reveal);
    window.addEventListener("portfolio:find", find);
    return () => {
      window.removeEventListener("hashchange", reveal);
      window.removeEventListener("portfolio:navigate", reveal);
      window.removeEventListener("portfolio:find", find);
    };
  }, []);
  const filtering = Boolean(query.trim()) || group !== ALL;
  const limit = !expanded && !filtering;
  const shown = directory
    .filter((g) => group === ALL || g.group === group)
    .map((g) => ({ ...g, projects: g.projects.filter((p) => matches(query, keywords(p, g.group))) }))
    .filter((g) => g.projects.length);
  const count = shown.reduce((n, g) => n + g.projects.length, 0);
  return <section className="directory" data-ground="shelf" id="all-projects" aria-labelledby="directory-title">
    <div className="wrap">
      <header className="directory-head">
        {page ? <h1 id="directory-title">My work</h1> : <h2 id="directory-title">All projects</h2>}
        <p>{total} in all, from {page ? "the demos on the home page" : "the ones above"} to my first C programs.</p>
      </header>
      <div className="directory-tools">
        <label className="directory-search">Find a project
          <input type="search" placeholder="Name, language or tool" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <div className="pills" role="group" aria-label="Filter projects">
          {[ALL, ...directory.map((g) => g.group)].map((name) => <button key={name} aria-pressed={name === group} onClick={() => setGroup(name)}>{name}</button>)}
        </div>
      </div>
      <p className="sr-only" role="status">{limit ? FIRST : count} {count === 1 ? "project" : "projects"} shown</p>
      {(limit ? [{ group: shown[0].group, projects: shown.flatMap((g) => g.projects).slice(0, FIRST) }] : shown).map((g) => <section className="directory-group" key={g.group}>
        <h3>{g.group}</h3>
        <ul>{g.projects.map((p) => <li key={p.title}>
          <h4>{p.title}</h4>
          <p className="directory-tech">{p.tools}</p>
          <p>{p.text}</p>
          <div className="directory-links">
            {p.section && <a href={`/#${p.section}`} onClick={followSection}>{page ? "Try it" : "See it above"}</a>}
            {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer">Live<span className="sr-only">: {p.title}</span></a>}
            {p.code && <a href={p.code} target="_blank" rel="noopener noreferrer">Code<span className="sr-only">: {p.title}</span></a>}
          </div>
        </li>)}</ul>
      </section>)}
      {!filtering && <button className="plain directory-more" aria-expanded={expanded} onClick={() => {
        if (expanded) document.getElementById("all-projects").scrollIntoView({ block: "start" });
        setExpanded(!expanded);
      }}>{expanded ? "Show fewer projects" : "View all " + total + " projects"}</button>}
      {!count && <p className="directory-empty">No project matches that. <button className="plain" onClick={() => { setQuery(""); setGroup(ALL); }}>Show all projects</button></p>}
    </div>
  </section>;
}
