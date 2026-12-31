import { useEffect, useState } from "react";
import Copy from "./Copy";
import { level, line, tip, toast } from "../data/meter.mjs";

// Prompts and picks from the plugin's own test run: tool-picker/eval/results.json.
const ASKS = [
  ["ugh the login thing is broken again, worked fine yesterday", ["engineering:debug", "claude-mem:mem-search", "Sentry", "Vercel"], "login_fix"],
  ["site's down and customers are emailing, what do i do first", ["engineering:incident-response", "Sentry", "Gmail", "engineering:debug"], "site_down"],
  ["can u look over what i did today before i push, feel like i broke something", ["code-review", "engineering:code-review", "engineering:debug"], "review"],
  ["pushed an hour ago and the site still shows the old version??", ["Vercel", "engineering:debug", "engineering:deploy-checklist"], "old_version"],
  ["boss wants me to present this tmrw, can you make it into slides", ["anthropic-skills:pptx", "claude-mem:wowerpoint", "small-business:canva-creator"], "slides"],
  ["Write a SQL query for 30-day retention by signup cohort", ["data:write-query", "data:sql-queries"], "retention_sql"],
  ["what does HTTP 404 mean", [], "http_404"],
  ["can you explain big O notation like im 12", ["claude-mem:what-the"], "big_o"],
];
const FULL = 1000000;

/** Claude's desktop window, rebuilt small, with both plugins doing what they do in the real one. */
export default function Plugins() {
  const [ask, setAsk] = useState(0);
  const [picked, setPicked] = useState([]);
  const [sent, setSent] = useState(false);
  const [full, setFull] = useState(16);
  const [handed, setHanded] = useState(false);
  const [play, setPlay] = useState(false);
  const [note, setNote] = useState("");
  const [text, picks, topic] = ASKS[ask], stage = level(full);
  // The plugin warns once each time the chat crosses a line, not on every message.
  useEffect(() => { setNote(toast(stage === 2 ? 75 : 50 * stage)); }, [stage]);
  const choose = (i) => { setAsk(i); setPicked([]); setSent(false); setHanded(false); };
  const tick = (name) => setPicked((p) => (p.includes(name) ? p.filter((n) => n !== name) : [...p, name]));
  const handoff = () => { setHanded(true); setFull(4); };

  return <figure className="plugins">
    <p className="demo-try">Pick a first message and see what the plugin suggests. Then make the chat longer and watch the meter.</p>
    <div className="pills" role="group" aria-label="First message">{ASKS.map(([, , name], i) => <button key={name} aria-pressed={i === ask} onClick={() => choose(i)}>{["Broken login", "Site down", "Check my work", "Old version", "Make slides", "Write SQL", "Quick question", "A real miss"][i]}</button>)}</div>
    <div className="desk">
      <div className="desk-bar" aria-hidden="true"><i /><i /><i /></div>
      <div className="desk-chat">
        <p className="desk-me">{text}</p>
        {picks.length === 0 ? <p>Nothing installed fits this one, so tool-picker stays out of the way and Claude just answers.</p>
          : sent ? <p>{picked.length ? `Using ${picked.join(", ")}.` : "Going ahead without any of them."} <button className="plain" onClick={() => setSent(false)}>Change</button></p>
          : <fieldset data-print="">
              <legend>Which of these should I use?</legend>
              {picks.map((name) => <label key={ask + name}><input type="checkbox" checked={picked.includes(name)} onChange={() => tick(name)} /><span>{name}</span></label>)}
              <button onClick={() => setSent(true)}>{picked.length ? `Continue with ${picked.length}` : "Skip"}</button>
            </fieldset>}
        {topic === "big_o" && <p>This one is wrong. A plain question should get no list, and it got one on 4 of the 26 plain questions in the test.</p>}
        {handed && <p className="desk-file">Wrote handoff_{topic}_{new Date().toLocaleDateString("en-CA")}.md. This is the fresh chat, starting from that note.</p>}
      </div>
      <div className="desk-note" role="status">{note && <p key={note}>{note}</p>}</div>
      <p className="desk-meter" data-level={stage}><b>{line(full, FULL)}</b>{tip(full) && ` · ${tip(full)}`}</p>
      <div className="desk-prompt"><span>Reply to Claude</span><button onClick={handoff} disabled={full < 5}>/handoff</button></div>
    </div>
    <label className="desk-fill"><span>Make the chat longer</span><input type="range" min="1" max="99" value={full} onChange={(e) => { setFull(Number(e.target.value)); setHanded(false); }} /></label>
    <figcaption>Rebuilt for this page. The messages and picks come from tool-picker’s recorded test, and the meter uses context-meter’s own limits and wording.</figcaption>
    <details className="proof-extra"><summary>Install in Claude Code</summary>
      {[
        ["tool-picker", "/plugin marketplace add Shrey-Parikh31/tool-picker", "/plugin install tool-picker@tool-picker"],
        ["context-meter", "/plugin install context-meter --marketplace Shrey-Parikh31/context-meter"]
      ].map(([name,...cmds])=><div key={name} className="install">
        <b>{name}</b>
        {cmds.map((cmd,i)=><div className="formula" key={cmd}><code>{cmd}</code>
          <Copy value={cmd} label={"Copy "+name+" command "+(i+1)}>Copy</Copy></div>)}
      </div>)}
    </details>
    <div className="shots">
      <figure>
        {play ? <img src="/tool-picker-demo.gif" width="1100" height="627" alt="Recording of tool-picker in Claude Code offering places to look for production errors" />
          : <button onClick={() => setPlay(true)} aria-label="Play the tool-picker recording"><img src="/tool-picker-poster.jpg" width="1100" height="627" loading="lazy" alt="tool-picker in Claude Code, asking which sources to check for production errors" /><span>Play</span></button>}
        <figcaption>tool-picker in a real session{play && <> <button className="plain" onClick={() => setPlay(false)}>Stop</button></>}</figcaption>
      </figure>
      <figure>
        <img src="/context-meter.png" width="394" height="60" loading="lazy" alt="Context 16% (162k of 1000k tokens), in green" />
        <figcaption>context-meter in the Claude desktop app</figcaption>
      </figure>
    </div>
  </figure>;
}
