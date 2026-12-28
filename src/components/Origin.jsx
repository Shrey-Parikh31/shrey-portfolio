import { useState } from "react";
import { experience, profile } from "../data/content";
import "./Origin.css";

// Up front: the two current roles and the two software internships.
const isLead = (job, i) => i < 2 || job.role === "Software and QA Intern";

export default function Origin({ all = false }) {
  const [expanded,setExpanded]=useState(all);
  return (
    <section id="origin" className="origin" data-ground="paper">
      <div className="wrap">
        <h2 className="origin-h">Experience</h2>
          <ol className="captions" id="work-history">
            {(expanded ? experience : experience.filter(isLead)).map((job) => (
              <li key={job.role + job.org}>
                <p className="cap-when">{job.dates}</p>
                <h3>{job.role}</h3>
                <p className="cap-org">{job.org}</p>
                <p>{job.line}</p>
              </li>
            ))}
          </ol>
        {!all && <button className="history-open" aria-controls="work-history" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>{expanded ? "Show less" : "View full work history"}</button>}
        <p className="origin-more">
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">Find me on LinkedIn</a>
        </p>

        <dl className="kit">
          <div>
            <dt>Education</dt>
            <dd>B.S. in Computer Science, Mathematics minor. Penn State Harrisburg, May 2027.</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
