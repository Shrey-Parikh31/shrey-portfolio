import { useEffect, useRef, useState } from "react";
import { calm } from "./motion";
import { HOLD, sell } from "../data/shop.mjs";

// Ten rows of eighteen, the 180 seats of the recorded run, with an aisle after the ninth.
export const ROWS = 10, COLS = 18;
const ALL = ROWS * COLS, W = 18, H = 14, GAP = 6, AISLE = 16, FASTER = 8;
const at = (i) => { const r = Math.floor(i / COLS), c = i % COLS; return { x: c * (W + GAP) + (c > 8 ? AISLE : 0), y: 34 + r * (H + GAP) }; };
const WIDTH = COLS * (W + GAP) - GAP + AISLE, HEIGHT = 34 + ROWS * (H + GAP) - GAP;
const name = (i) => `Row ${String.fromCharCode(65 + Math.floor(i / COLS))}, seat ${i % COLS + 1}`;
const START = "Pick any free seat.";

/** The shop's rules on a seat map: hold a seat and pay in time, then send a crowd at it with and without the lock. */
export default function Rush() {
  const [seats, setSeats] = useState(() => Array(ALL).fill(0)); // tickets sold for each seat
  const [mine, setMine] = useState(null); // the seat you hold, or bought
  const [paid, setPaid] = useState(false);
  const [left, setLeft] = useState(HOLD);
  const [said, setSaid] = useState(START);
  const [fans, setFans] = useState(500);
  const [lock, setLock] = useState(true);
  const [result, setResult] = useState(null);
  const timer = useRef(0), holding = mine !== null && !paid;
  useEffect(() => () => clearInterval(timer.current), []);

  useEffect(() => {
    if (!holding) return;
    const start = performance.now();
    const id = setInterval(() => {
      const rest = HOLD - (performance.now() - start) / 1000 * FASTER;
      setLeft(Math.max(0, Math.ceil(rest)));
      if (rest > 0) return;
      setSaid(`Time ran out. ${name(mine)} is back on sale.`);
      setMine(null);
    }, 100);
    return () => clearInterval(id);
  }, [holding, mine]);

  function pick(i) {
    if (i === mine || timer.current) return; // no picking while a crowd is buying
    if (seats[i]) return setSaid(`${name(i)} is already sold.`);
    if (paid) return setSaid(`You already bought ${name(mine)}. Start again to pick another.`);
    setSaid(mine === null ? `${name(i)} is yours to pay for. Nobody else can take it until the time runs out.` : `Swapped. You let go of ${name(mine)} and hold ${name(i)}, in one step.`);
    setLeft(HOLD); setMine(i);
  }
  function pay(ok) {
    if (!ok) return setSaid(`The bank said no. ${name(mine)} is still held for you, so you can try another card.`);
    setPaid(true);
    setSeats((list) => list.map((n, i) => (i === mine ? 1 : n)));
    setSaid(`Sold. ${name(mine)} is on your ticket and no one else’s.`);
  }
  const stop = () => { clearInterval(timer.current); timer.current = 0; };
  function rush() {
    stop();
    // A second rush starts on an empty house, apart from your seat.
    const base = Array.from({ length: ALL }, (_, i) => (paid && i === mine ? 1 : 0));
    const { rounds, missed } = sell(base.flatMap((n, i) => (n || i === mine ? [] : [i])), fans, lock);
    const sold = rounds.flat(), end = [...base];
    for (const [i, n] of sold) end[i] = n;
    const done = () => { setSeats(end); setResult({ seats: sold.length, twice: sold.filter(([, n]) => n > 1).length, missed, lock }); };
    setResult(null);
    if (calm()) return done();
    const now = [...base];
    setSeats(base);
    let k = 0;
    timer.current = setInterval(() => {
      if (k === rounds.length) { stop(); return done(); }
      for (const [i, n] of rounds[k++]) now[i] = n;
      setSeats([...now]);
    }, 130);
  }
  function reset() { stop(); setSeats(Array(ALL).fill(0)); setMine(null); setPaid(false); setResult(null); setSaid(START); }
  const state = (n, i) => (i === mine ? (paid ? "bought" : "mine") : n > 1 ? "twice" : n ? "sold" : "free");
  const free = seats.findIndex((n, i) => !n && i !== mine);

  return <figure className="rush">
    <p className="demo-try">Pick a seat and pay before the 2 minutes run out. Then send a crowd and see who gets the rest.</p>
    <svg data-print="" viewBox={`-2 -2 ${WIDTH + 4} ${HEIGHT + 4}`} role="img" aria-label={`Seat map: ${seats.filter(Boolean).length} of ${ALL} seats sold`}
      onClick={(e) => { const i = e.target.dataset?.seat; if (i !== undefined) pick(Number(i)); }}>
      <rect className="rush-stage" x={WIDTH / 2 - 130} y="0" width="260" height="8" />
      {seats.map((n, i) => { const { x, y } = at(i); return <rect key={i} data-seat={i} data-state={state(n, i)} x={x} y={y} width={W} height={H} rx="3" />; })}
    </svg>
    <p className="rush-read" aria-live="polite">{said}</p>
    <div className="rush-hold" data-on={holding || undefined}><i style={{ width: holding ? `${left / HOLD * 100}%` : 0 }} /><span>{holding && `${left} seconds left to pay, running ${FASTER} times faster than the shop`}</span></div>
    <div className="rush-act">{holding
      ? <><button onClick={() => pay(true)}>Pay</button><button onClick={() => pay(false)}>Pay with a card that fails</button></>
      : <button disabled={free < 0 || paid} onClick={() => pick(free)}>Hold a seat</button>}
      <button onClick={reset}>Start again</button></div>

    <div className="rush-crowd">
      <label><span>Send <b>{fans.toLocaleString("en-US")} fans</b> at once</span><input type="range" min="50" max="2000" step="50" value={fans} onChange={(e) => setFans(Number(e.target.value))} /></label>
      <div className="rush-send"><div className="pills" role="group" aria-label="Safeguards"><button aria-pressed={lock} onClick={() => setLock(true)}>Safeguards on</button><button aria-pressed={!lock} onClick={() => setLock(false)}>Safeguards off</button></div>
        <div className="rush-act"><button onClick={rush}>Send the crowd</button></div></div>
      <dl aria-live="polite" data-empty={!result || undefined}>{[["Seats sold", result?.seats], ["Sold to more than one fan", result?.twice, result?.twice > 0], ["Fans with no seat", result?.missed]].map(([what, n, bad]) => <div key={what} data-bad={bad || undefined}><dt>{what}</dt><dd>{n?.toLocaleString("en-US")}</dd></div>)}</dl>
    </div>
    <figcaption>A simulation of the shop’s rules, with 40 fans shopping at a time. The shop has two safeguards: it locks a seat while it checks it, and its database allows only one ticket per seat. The off side has neither, and the shop never runs that way. The figures below come from a real recorded run with 500 pretend fans.</figcaption>
  </figure>;
}
