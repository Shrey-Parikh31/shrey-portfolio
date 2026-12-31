import { useEffect, useRef, useState } from "react";
import { calm } from "./motion";
import { CONFIG, makeDetector, score } from "../data/detector.mjs";
import { DRIVES } from "../data/drives.mjs";
import { linear, toG } from "../data/motion.mjs";

const canSense = matchMedia("(hover: none)").matches && "DeviceMotionEvent" in window;
const HZ = 10, SECONDS = 9, KEEP = HZ * SECONDS;

function Trip({ trip }) {
  const [at, setAt] = useState(trip.samples.length);
  const [playing,setPlaying] = useState(false);
  useEffect(()=>{
    if(!playing)return;
    const id=setTimeout(()=>{
      if(at<trip.samples.length)setAt(at+1);
      else setPlaying(false);
    },1000/HZ);
    return ()=>clearTimeout(id);
  },[playing,at,trip]);
  const points=trip.samples.slice(0,at).map((g,i)=>[i*6,70-60*Math.min(1,Math.max(-1,g))]);
  const events=trip.events.filter(e=>e.id<=trip.offset+at);
  return <details className="proof-extra" onToggle={e=>{if(!e.currentTarget.open)setPlaying(false)}}>
    <summary>Previous trip, score {score(trip.events,1)}</summary>
    <p>Final {(trip.samples.length/HZ).toFixed(1)} seconds</p>
    <svg viewBox="0 0 540 140" role="img" aria-label="Recorded accelerometer trace">
      <polyline points={points.join(" ")} stroke="currentColor" strokeWidth="2" fill="none" />
      {events.filter(e=>e.id>trip.offset).map(e=><circle key={e.id} cx={points[e.id-trip.offset-1][0]} cy={points[e.id-trip.offset-1][1]} r="5" fill="var(--accent)"/>)}
    </svg>
    <div className="trip-replay">
      <button className="plain" onClick={()=>{if(at===trip.samples.length)setAt(1);setPlaying(!playing)}}>{playing?"Pause":"Replay"}</button>
      <input type="range" aria-label="Previous trip time" min={1} max={trip.samples.length} value={at} onChange={e=>{setPlaying(false);setAt(Number(e.target.value))}}/>
      <span>Score {score(events,1)}</span>
    </div>
  </details>;
}

/** The app's own detector, fed by the visitor's hand, or on a phone by its real accelerometer. */
export default function Drive() {
  const canvas = useRef(null), hand = useRef({ y: 0, at: 0, speed: 0, last: 0, push: 0 });
  const reset=useRef(null), reading=useRef(null), began=useRef(null);
  const [sense,setSense]=useState("off"); // off, on, or none when the phone gives nothing
  useEffect(() => {
    if (sense !== "on") return;
    // Every browser on an iPhone is Safari underneath, and Safari reports the opposite sign to the rest.
    const side = navigator.vendor.startsWith("Apple") ? -1 : 1;
    const read = ({ accelerationIncludingGravity: a }) => { if (a?.x != null) reading.current = toG(a, side); };
    addEventListener("devicemotion", read);
    const silent = setTimeout(() => { if (!reading.current) setSense("none"); }, 1500);
    began.current(true);
    return () => { removeEventListener("devicemotion", read); clearTimeout(silent); reading.current = null; began.current(false); };
  }, [sense]);
  async function useSensor() {
    if (sense === "on") return setSense("off");
    try {
      const answer = await DeviceMotionEvent.requestPermission?.();
      setSense(answer && answer !== "granted" ? "none" : "on");
    } catch { setSense("none"); }
  }
  const [trip,setTrip]=useState(null);
  const [events, setEvents] = useState([]);
  const [seen, setSeen] = useState(null); // the latest crossing the wait kept from counting
  const [set, setSet] = useState({ threshold: CONFIG.threshold, debounceMs: CONFIG.debounceMs });
  const cfg = useRef(CONFIG), plan = useRef([]);
  const [drive, setDrive] = useState(null), [driving, setDriving] = useState(false);
  const change = (part) => {
    const next = { ...set, ...part };
    setSet(next);
    cfg.current = { ...CONFIG, ...next };
    if (drive === null) { reset.current([]); setTrip(null); } else play(drive);
  };
  const play = (i) => { reset.current([]); setTrip(null); setDrive(i); setDriving(true); plan.current = [...DRIVES[i].g]; };
  useEffect(() => {
    const el = canvas.current, ctx = el.getContext("2d");
    let detect = makeDetector(cfg.current), pull = linear();
    detect({ x: 0, y: 0, z: 1 }, 0); // one reading at rest, so it knows which way is down
    const trace = Array(KEEP).fill(0), marks = [];
    let sensing = false, tick = 0, visible = false, timer = 0, shown = 0;
    function draw() {
      const ratio = Math.min(2, devicePixelRatio || 1), w = el.clientWidth, h = el.clientHeight;
      if (!w) return;
      if (el.width !== Math.round(w * ratio)) { el.width = Math.round(w * ratio); el.height = Math.round(h * ratio); }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const style = getComputedStyle(el), ink = style.color, accent = style.getPropertyValue("--accent");
      const mid = h / 2, unit = h * .42, step = w / (KEEP - 1);
      ctx.strokeStyle = ink;
      for (const g of [cfg.current.threshold, -cfg.current.threshold]) { ctx.globalAlpha = .4; ctx.setLineDash([2, 5]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, mid - g * unit); ctx.lineTo(w, mid - g * unit); ctx.stroke(); }
      ctx.setLineDash([]); ctx.globalAlpha = 1; ctx.lineWidth = 2; ctx.lineJoin = "round";
      ctx.beginPath();
      trace.forEach((g, i) => { const x = i * step, y = mid - Math.max(-1.1, Math.min(1.1, g)) * unit; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.strokeStyle = accent;
      for (const m of marks) { const x = (m.tick - tick + KEEP - 1) * step; if (x > 0) { ctx.beginPath(); ctx.arc(x, mid - Math.max(-1.1, Math.min(1.1, m.g)) * unit, m.same ? 4 : 5, 0, 7); if (m.same) ctx.stroke(); else ctx.fill(); } }
    }
    reset.current = (events) => {
      const count=Math.min(KEEP,tick);
      setTrip({samples:trace.slice(-count), offset:tick-count, events, key:performance.now()});
      trace.fill(0); marks.length=0; tick=0;
      shown=17;
      hand.current={y:0,at:0,speed:0,last:0,push:0};
      detect=makeDetector(cfg.current); pull=linear();
      if(!sensing)detect({x:0,y:0,z:1},0);
      plan.current = []; setDrive(null); setDriving(false);
      setEvents([]); setSeen(null); draw();
    };
    // Switching between the hand and the sensor starts a clean trip, since each has its own idea of down.
    began.current = (on) => { sensing = on; reset.current([]); setTrip(null); };
    function push(g, hit) {
      tick++;
      trace.push(g); trace.shift();
      // Over the limit but inside the wait: the same move, so it gets a hollow dot and no event.
      const same = !hit && Math.abs(g) >= cfg.current.threshold && !(marks.at(-1)?.tick >= tick - 2);
      if (hit || same) marks.push({ tick, g, same });
      while (marks[0]?.tick <= tick - KEEP) marks.shift();
      if (hit) { setEvents((list) => [...list, { ...hit, id: tick }]); setSeen(null); }
      else if (same) setSeen({ type: g < 0 ? "harsh_brake" : "harsh_accel", g: Math.abs(g) });
      draw();
    }
    function sample() {
      if (!visible) return;
      if (sensing && !reading.current) return;
      if (sensing) return push(pull(reading.current), detect(reading.current, performance.now()));
      const h = hand.current;
      // With motion reduced the trace holds still until the visitor gives it something to show.
      const planned = plan.current.length ? plan.current.shift() : null;
      if (planned !== null && !plan.current.length) setDriving(false);
      if (calm() && planned === null && Math.abs(h.speed) + Math.abs(h.last) + Math.abs(h.push) < .02) return;
      // Light road noise, and one hard brake to start with, so the trace reads as a drive before it is touched.
      if (++shown === 16 && !calm() && planned === null) h.push = -.62;
      // Gain tuned so an ordinary up or down stroke crosses the limit; capped so a flick doesn't read as a crash.
      const g = Math.max(-1.2, Math.min(1.2, (planned ?? 0) + (Math.random() - .5) * (planned === null ? .07 : .03) + (h.speed - h.last) / (1 / HZ) / 26 + h.push));
      h.last = h.speed; h.speed *= .55; h.push *= .35;
      // Flat phone: gravity on z, the road on y, exactly how the app reads it.
      // Real time, not ticks: with motion reduced the trace pauses, and the gap between events must still pass.
      push(g, detect({ x: 0, y: g, z: 1 }, performance.now()));
    }
    timer = setInterval(sample, 1000 / HZ);
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; draw(); });
    seen.observe(el);
    const size = new ResizeObserver(draw); size.observe(el);
    return () => { clearInterval(timer); seen.disconnect(); size.disconnect(); };
  }, []);
  const move = (e) => {
    const h = hand.current, now = performance.now(), gap = now - h.at;
    if (gap < 120 && gap > 0) h.speed = h.speed * .4 + .6 * Math.max(-26, Math.min(26, (h.y - e.clientY) / gap * 5.2));
    h.y = e.clientY; h.at = now;
  };
  const latest = events.at(-1);
  const moves = `${events.length} harsh ${events.length === 1 ? "move" : "moves"}`;
  return <figure className="drive">
    <p className="demo-try">{canSense ? "Pick a drive, or press Brake." : "Pick a drive, or flick your mouse on the chart: up speeds up, down brakes."} Every harsh move costs 10 points.</p>
    <div className="pills" role="group" aria-label="Ready-made drives">{DRIVES.map(({ name }, i) => <button key={name} aria-pressed={i === drive} disabled={sense === "on"} onClick={() => play(i)}>{name}</button>)}</div>
    <canvas ref={canvas} data-print="" onPointerMove={move} role="img" aria-label={`Live acceleration trace. Dashed lines mark the ${set.threshold.toFixed(2)} g limit.`} />
    <div className="drive-read">
      <p aria-hidden={latest ? "true" : undefined}>{seen ? <><b>{seen.type === "harsh_brake" ? "Harsh brake" : "Hard acceleration"}</b> {seen.g.toFixed(2)} g, same move, not counted</> : latest ? <><b>{latest.type === "harsh_brake" ? "Harsh brake" : "Hard acceleration"}</b> {Math.abs(latest.g).toFixed(2)} g</> : sense === "on" ? "Push your phone forward, then stop it hard." : "No harsh moves yet."}</p>
      <p className="sr-only" aria-live="polite">{latest && `${latest.type === "harsh_brake" ? "Harsh brake" : "Hard acceleration"} ${Math.abs(latest.g).toFixed(2)} g`}</p>
      <p className="drive-score"><b>{score(events, 1)}</b> score</p>
      <div>{canSense && sense !== "none" && <button aria-pressed={sense === "on"} onClick={useSensor}>{sense === "on" ? "Stop the sensor" : "Use this phone’s sensor"}</button>}
        {sense !== "on" && <><button onClick={() => { hand.current.push = -.7; }}>Brake</button><button onClick={() => { hand.current.push = .7; }}>Accelerate</button></>}
        {events.length > 0 && <button onClick={() => reset.current(events)}>New trip</button>}</div>
    </div>
    <div className="drive-set">
      <label><span>Harsh means over <b>{set.threshold.toFixed(2)} g</b>{set.threshold === CONFIG.threshold && ", the app’s setting"}</span><input type="range" min="0.1" max="0.6" step="0.05" value={set.threshold} onChange={(e) => change({ threshold: Number(e.target.value) })} /></label>
      <label><span>Then wait <b>{(set.debounceMs / 1000).toFixed(1)} s</b>{set.debounceMs === CONFIG.debounceMs && ", the app’s setting"}</span><input type="range" min="0" max="3000" step="500" value={set.debounceMs} onChange={(e) => change({ debounceMs: Number(e.target.value) })} /></label>
    </div>
    <p className="drive-said" role="status">{drive !== null && !driving && `${DRIVES[drive].name}: ${moves} over ${set.threshold.toFixed(2)} g, so the score is ${score(events, 1)}. Now move a setting and it drives again.`}</p>
    <figcaption>{sense === "on" ? "Real readings from your phone’s sensor. They stay on this page." : sense === "none" ? "This phone shared no readings, so the buttons stand in for a car." : canSense ? "The buttons stand in for a car." : "Your hand stands in for the phone."} The detection is the app’s own code, reading ten times a second. A push that comes during the wait is the same move, so it gets a hollow dot and costs nothing. The three drives are made up.</figcaption>
    {trip && <Trip key={trip.key} trip={trip}/>}
  </figure>;
}
