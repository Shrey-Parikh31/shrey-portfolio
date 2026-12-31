import { useEffect, useRef } from "react";
import TrackerCursor from "../components/TrackerCursor";
import Webs from "../components/Webs";
import Contact from "../components/Contact";
import Origin from "../components/Origin";
import ProjectDirectory from "../components/ProjectDirectory";
import useGround from "../components/useGround";
import { startSmoothScroll } from "../components/smoothScroll";
import { experience, profile, research } from "../data/content";
import { directory } from "../data/directory";
import Skills from "./Skills";
import "../components/ProjectDirectory.css";
import "./Page.css";

const away = { target: "_blank", rel: "noopener noreferrer" };
const now = experience.filter((job) => job.dates.endsWith("Present"));
const coded = directory.map((g) => ({ ...g, projects: g.projects.filter((p) => p.code) })).filter((g) => g.projects.length);
const repos = coded.reduce((n, g) => n + g.projects.length, 0);

function Lead({ title, children }) {
  return <header className="wrap page-lead"><h1>{title}</h1>{children}</header>;
}

const PAGES = {
  about: { title: "About me", ground: "paper", body: () => <>
    <Lead title="About me"><p className="page-intro">{profile.pitch}</p></Lead>
    <div className="wrap">
    <dl className="page-facts">
      <div><dt>Looking for</dt><dd>New-grad roles in AI, evaluation, platform and forward deployed engineering, starting May 2027.</dd></div>
      <div><dt>Education</dt><dd><p>B.S. in Computer Science, Mathematics minor. Penn State Harrisburg, May 2027.</p><p>Before that, B.Tech coursework in Computer Science and Engineering at Nirma University in Ahmedabad, July 2023 to June 2025, then a transfer to Penn State.</p></dd></div>
      <div><dt>Right now</dt><dd>{now.map((job) => <p key={job.role}><b>{job.role}</b>, {job.org}. {job.line}</p>)}</dd></div>
      <div><dt>Research</dt><dd><p>{research.role}, advised by {research.advisor}. {research.abstract}</p><p>{research.honors.join(". ")}.</p></dd></div>
    </dl>
    <p className="page-next"><a className="btn" href="/skills">Every skill, and where I used it</a> <a className="btn" href="/linkedin">Full work history</a> <a className="btn" href="/work">All my projects</a></p>
    </div>
  </> },
  work: { title: "My work", ground: "shelf", body: () => <ProjectDirectory page /> },
  skills: { title: "Skills", ground: "paper", body: () => <>
    <Lead title="Skills" />
    <div className="wrap"><Skills /></div>
  </> },
  resume: { title: "Resume", ground: "paper", body: () => <>
    <Lead title="Resume">
      <p className="page-intro">One page. Download it, or read it here.</p>
      <p className="page-next"><a className="btn btn-primary" href={profile.resume} download>Download the PDF</a> <a className="btn" href={profile.resume} {...away}>Open it in a new tab</a></p>
    </Lead>
    <div className="wrap"><img className="page-resume" src="/resume-page.webp" width="1313" height="1700" alt="Shrey Parikh’s one-page resume. The PDF above has the same text." /></div>
  </> },
  linkedin: { title: "LinkedIn", ground: "paper", body: () => <>
    <Lead title="LinkedIn">
      <p className="page-intro">My full work history.</p>
      <p className="page-next"><a className="btn btn-primary" href={profile.linkedin} {...away}>Open my LinkedIn</a></p>
    </Lead>
    <Origin all />
  </> },
  github: { title: "GitHub", ground: "shelf", body: () => <>
    <Lead title="GitHub">
      <p className="page-intro">The code for {repos} of my projects is public. Each one opens on GitHub.</p>
      <p className="page-next"><a className="btn btn-primary" href={profile.github} {...away}>Open my GitHub</a></p>
    </Lead>
    <div className="wrap page-repos">{coded.map((g) => <section className="directory-group" key={g.group}>
      <h2>{g.group}</h2>
      <ul>{g.projects.map((p) => <li key={p.title}>
        <h3>{p.title}</h3>
        <p className="directory-tech">{p.tools}</p>
        <p>{p.text}</p>
        <div className="directory-links">
          {p.live && <a href={p.live} {...away}>Live<span className="sr-only">: {p.title}</span></a>}
          <a href={p.code} {...away}>Code<span className="sr-only">: {p.title}</span></a>
        </div>
      </li>)}</ul>
    </section>)}</div>
  </> },
  email: { title: "Email", ground: "cover" },
};

/** A page of its own, reached from the tracker. The home page's colours, cursor and tracker come along. */
export default function Page({ name }) {
  const { title, ground, body: Body } = PAGES[name];
  const shell = useRef(null);
  useEffect(() => { document.title = `${title}, Shrey Parikh`; }, [title]);
  useEffect(() => startSmoothScroll(), []);
  useGround(shell);
  return <>
    <div className="portfolio-shell page" ref={shell} data-on={ground}>
      {/* "#hero" lands on the cover without replaying the entrance, which is for fresh visits and reloads. */}
      <header className="page-head wrap">
        <a className="brand" href="/#hero">Shrey Parikh</a>
        <a href="/#hero">Back to the home page</a>
      </header>
      <main>
        {Body && <div className="page-body" data-ground={ground}><Body /></div>}
        <Contact page={name === "email"} />
      </main>
    </div>
    <TrackerCursor />
    <Webs />
  </>;
}
