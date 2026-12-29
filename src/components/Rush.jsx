import { useEffect, useRef, useState } from "react";

// Ten rows of eighteen, the 180 seats of the recorded run, with an aisle after the ninth.
export const ROWS = 10, COLS = 18, FANS = 500;
const ALL = ROWS * COLS, W = 18, H = 14, GAP = 6, AISLE = 16;
const at = (i) => { const r = Math.floor(i / COLS), c = i % COLS; return { r, c, x: c * (W + GAP) + (c > 8 ? AISLE : 0), y: 34 + r * (H + GAP) }; };
const WIDTH = COLS * (W + GAP) - GAP + AISLE, HEIGHT = 34 + ROWS * (H + GAP) - GAP;
const name = (i) => `row ${String.fromCharCode(65 + Math.floor(i / COLS))}, seat ${i % COLS + 1}`;
const shuffle = (list) => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };

/** The shop's seat rule: many fans can ask for a seat at once, and the first to lock it is the only one who gets it. */
export default function Rush() {
  const [seats, setSeats] = useState(() => Array(ALL).fill("free")); // free, held or sold
  const [said, setSaid] = useState(`${ALL} seats, all free. Click one, and four fans try for it at the same moment.`);
  const run = useRef(0);
  useEffect(() => () => cancelAnimationFrame(run.current), []);

  function grab(i) {
    if (seats[i] !== "free") return setSaid(`${name(i)[0].toUpperCase() + name(i).slice(1)} is already ${seats[i]}. Each seat goes to one fan.`);
    const winner = 1 + Math.floor(Math.random() * 4);
    setSeats((list) => list.map((s, k) => (k === i ? "held" : s)));
    setSaid(`Four fans clicked ${name(i)} at the same moment. Fan ${winner} locked it first and holds it; the other three were told it’s taken.`);
  }
  function rush() {
    cancelAnimationFrame(run.current);
    const order = shuffle(seats.flatMap((s, i) => (s === "free" ? [i] : []))), start = performance.now();
    const T = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 2400;
    setSaid(`${FANS} fans are buying at once…`);
    const step = (now) => {
      const k = T ? Math.min(order.length, Math.max(0, Math.round((now - start) / T * order.length))) : order.length;
      const sold = new Set(order.slice(0, Math.max(0, k - 8))), held = new Set(order.slice(Math.max(0, k - 8), k));
      setSeats((list) => list.map((s, i) => (sold.has(i) ? "sold" : held.has(i) ? "held" : s === "held" ? "sold" : s)));
      if (k < order.length) run.current = requestAnimationFrame(step);
      else {
        setSeats((list) => list.map(() => "sold"));
        setSaid(`Sold out. Every one of the ${ALL} seats went to exactly one fan, and the other ${FANS - ALL} fans missed out.`);
      }
    };
    run.current = requestAnimationFrame(step);
  }
  function reset() {
    cancelAnimationFrame(run.current);
    setSeats(Array(ALL).fill("free"));
    setSaid(`${ALL} seats, all free. Click one, and four fans try for it at the same moment.`);
  }

  return <figure className="rush">
    <svg data-print="" viewBox={`-2 -2 ${WIDTH + 4} ${HEIGHT + 4}`} role="img" aria-label={`Seat map: ${seats.filter((s) => s === "sold").length} of ${ALL} seats sold`}
      onClick={(e) => { const i = e.target.dataset?.seat; if (i !== undefined) grab(Number(i)); }}>
      <rect className="rush-stage" x={WIDTH / 2 - 130} y="0" width="260" height="8" />
      {seats.map((s, i) => { const { x, y } = at(i); return <rect key={i} data-seat={i} data-state={s} x={x} y={y} width={W} height={H} rx="3" />; })}
    </svg>
    <p className="rush-read" aria-live="polite">{said}</p>
    <div className="rush-act">
      <button onClick={() => { const free = seats.flatMap((s, i) => (s === "free" ? [i] : [])); grab(free.length ? free[Math.floor(Math.random() * free.length)] : 0); }}>Four fans, one seat</button>
      <button onClick={rush}>Send the rush</button>
      <button onClick={reset}>Empty the house</button>
    </div>
    <figcaption>The rule here is the shop’s: one hold per seat, for whoever locks it first. The counts below come from a recorded run of {FANS} pretend fans on one laptop. The order the seats fill in here is random.</figcaption>
  </figure>;
}
