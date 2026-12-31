import { useEffect, useRef, useState } from "react";
import { calm } from "./motion";
import { DOORS, rush, traffic } from "../data/door.mjs";
import { at, CROWDS, LIMIT, RULES, SENT } from "../data/seats.mjs";

const STEP = 15, BAR = 11, SEAT = 15, TOP = 38, FLOOR = TOP + LIMIT * SEAT, LAST = 59, WIDTH = 60 * STEP - (STEP - BAR);
const share = (n, of) => `${Math.round(n / of * 100)}%`;
const sum = (list) => list.reduce((a, b) => a + b, 0);

/** Who held the seats, moment by moment, up to moment `i`. Marks above the bars are people turned away. */
function Chart({ run, i, limit, label, onPick }) {
  const point = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    onPick(Math.min(LAST, Math.max(0, Math.floor((e.clientX - box.left) / box.width * 60))));
  };
  return <svg data-print="" viewBox={`0 0 ${WIDTH} ${FLOOR}`} role="img" aria-label={label} onPointerDown={point} onPointerMove={(e) => (e.buttons || e.pointerType === "mouse") && point(e)}>
    <line className="seats-full" x2={WIDTH} y1={FLOOR - limit * SEAT} y2={FLOOR - limit * SEAT} />
    {run.greg.map((g, k) => { const o = run.others[k], no = run.refused[k] * 9; return <g key={k} data-later={k > i || undefined}>
      <rect data-who="others" x={k * STEP} y={FLOOR - o * SEAT} width={BAR} height={o * SEAT} />
      <rect data-who="greg" x={k * STEP} y={FLOOR - (o + g) * SEAT} width={BAR} height={g * SEAT} />
      <rect data-who="refused" x={k * STEP} y={FLOOR - limit * SEAT - 8 - no} width={BAR} height={no} />
    </g>; })}
    <path d={Array.from({ length: limit + 1 }, (_, s) => `M0 ${FLOOR - s * SEAT}H${WIDTH}`).join("")} />
    <line x1={i * STEP + BAR / 2} x2={i * STEP + BAR / 2} y1={FLOOR - limit * SEAT - 4} y2={FLOOR} />
  </svg>;
}

/** What the limit itself is for: the wait for a first word as the crowd grows, with and without one. */
function Crowd() {
  const [pick, setPick] = useState(4);
  const c = CROWDS[pick], most = CROWDS.at(-1).open;
  return <details className="proof-extra crowd">
    <summary>What if nobody limits the crowd?</summary>
    <p>Make the crowd bigger and compare the wait for the first word.</p>
    <div className="pills" role="group" aria-label="Requests a second">{CROWDS.map(({ rate }, i) => <button key={rate} aria-pressed={i === pick} onClick={() => setPick(i)}>{rate} a second</button>)}</div>
    <dl aria-live="polite">{[["No limit", c.open], ["Limit of 16", c.capped]].map(([name, wait]) => <div key={name}><dt>{name}</dt><dd><i style={{ width: `${Math.max(.4, wait / most * 100)}%` }} /><b>{wait} s</b></dd></div>)}</dl>
    <p>{c.refused ? `The price of the short wait: ${c.refused} of ${c.sent.toLocaleString("en-US")} requests were turned away.` : `At this size the limit turned nobody away, out of ${c.sent} requests.`} Recorded over three runs. 95 of 100 answered requests waited this long or less. The limit is vLLM’s own setting. My gateway decides who it falls on.</p>
  </details>;
}

/** The door to a model with 16 seats: replay the recorded runs, or send a rush of your own at the same rules. */
export default function Seats() {
  const [own, setOwn] = useState(false);
  const [pick, setPick] = useState(1); // into DOORS: no rule, first, polite
  const [take, setTake] = useState(0); // which recorded run
  const [mine, setMine] = useState({ rate: 4, limit: LIMIT, seed: 1 });
  const [i, setI] = useState(LAST);
  const [playing, setPlaying] = useState(false);
  const frame = useRef(0);
  useEffect(() => {
    if (!playing) return;
    const start = performance.now();
    const step = (now) => {
      const k = Math.min(LAST, Math.floor((now - start) / 75));
      setI(k);
      if (k < LAST) frame.current = requestAnimationFrame(step); else setPlaying(false);
    };
    frame.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame.current);
  }, [playing]);
  const play = () => { if (calm()) return setI(LAST); setI(0); setPlaying(true); };

  const limit = own ? mine.limit : LIMIT;
  const asks = own && traffic(mine.rate, mine.seed);
  const runs = own ? DOORS.map(({ rule }) => rush(asks, rule, limit)) : [null, ...RULES.map((r) => ({ ...r.runs[take], sent: SENT }))];
  const run = runs[pick], greg = run.greg[i], others = run.others[i], away = sum(run.refused.slice(0, i + 1));
  const says = pick ? RULES[pick - 1].says : "Whoever asks first gets the seat. The server doesn’t know who is asking.";
  const now = `${at(i)} seconds in: Greg holds ${greg} of ${limit} seats, the other three hold ${others}. Turned away so far: ${away}.`;
  const change = (part) => { setPlaying(false); setMine({ ...mine, ...part }); setI(LAST); };
  const show = (yes) => { setPlaying(false); setOwn(yes); if (!yes && !pick) setPick(1); setI(LAST); };

  return <figure className="seats">
    <p className="demo-try">You run the door to an AI with {limit} seats. Greg asks for far too many. Switch the rule to let the other three in.</p>
    <div className="seats-pick">
      <div className="pills" role="group" aria-label="Which rush"><button aria-pressed={!own} onClick={() => show(false)}>Recorded on my Mac</button><button aria-pressed={own} onClick={() => show(true)}>Make your own rush</button></div>
      {own ? <div className="seats-knobs">
        <label><span>Greg asks <b>{mine.rate} times a second</b></span><input type="range" min="0.5" max="8" step="0.5" value={mine.rate} onChange={(e) => change({ rate: Number(e.target.value) })} /></label>
        <label><span>Seats <b>{mine.limit}</b></span><input type="range" min="6" max={LIMIT} value={mine.limit} onChange={(e) => change({ limit: Number(e.target.value) })} /></label>
      </div> : <div className="pills" role="group" aria-label="Recorded run">{[0, 1, 2].map((n) => <button key={n} aria-pressed={n === take} onClick={() => { setPlaying(false); setTake(n); setI(LAST); }}>Run {n + 1}</button>)}</div>}
    </div>

    <table>
      <thead><tr><th scope="col">Rule at the door</th><th scope="col">Ana, Ben and Cam get in</th><th scope="col">Greg gets in</th></tr></thead>
      <tbody>{DOORS.map(({ name }, k) => runs[k] && <tr key={name} data-on={k === pick || undefined}>
        <th scope="row"><button aria-pressed={k === pick} onClick={() => setPick(k)}>{name}</button></th>
        {["others", "greg"].map((who) => { const { answered, sent } = runs[k]; return <td key={who}><b>{share(answered[who], sent[who])}</b> <span>{answered[who]} of {sent[who]}</span></td>; })}
      </tr>)}</tbody>
    </table>
    <p className="seats-rule" aria-live="polite">{says}</p>

    <Chart run={run} i={i} limit={limit} onPick={(k) => { setPlaying(false); setI(k); }}
      label={`Seats in use over two minutes, out of ${limit}. Ana, Ben and Cam were turned away ${run.sent.others - run.answered.others} times.`} />
    <ul className="seats-key"><li data-who="others">Ana, Ben and Cam</li><li data-who="greg">Greg</li><li data-who="refused">One of the three turned away</li></ul>
    <input type="range" min="0" max={LAST} value={i} onChange={(e) => { setPlaying(false); setI(Number(e.target.value)); }} aria-label="Moment in the run" aria-valuetext={now} />
    <p className="seats-now" aria-hidden="true">{now}</p>
    <div className="rush-act"><button onClick={play}>Play the two minutes</button>{own && <button onClick={() => change({ seed: mine.seed + 1 })}>Send a different rush</button>}</div>
    <figcaption>{own
      ? "Simulated in your browser. The rules are my gateway’s own, rewritten in JavaScript, and the time each answer takes comes from 2,050 recorded ones. Over 300 rushes at 4 a second it gives the other three 69% and 92%. The real runs gave 68% and 90%."
      : "Recorded, not simulated: a small model on my laptop, the same two minutes of requests for both rules. Greg sends 4 a second and the others about one every three seconds each. The figures below cover all three runs."}</figcaption>
    <Crowd />
  </figure>;
}
