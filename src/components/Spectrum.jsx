import { useState } from "react";
import { comsol, COMSOL, FROM, GAMMA, half, model, PEAK } from "../data/spectrum.mjs";

const W = 640, H = 340, TOP = 24, FLOOR = 296, RIGHT = 548;
const x = (nm) => (nm - FROM) / 200 * RIGHT, y = (v) => FLOOR - v / PEAK * (FLOOR - TOP);
const wave = COMSOL.map((_, i) => FROM + i);
const points = (f) => wave.map((nm) => `${x(nm).toFixed(1)},${y(f(nm)).toFixed(1)}`).join(" ");
const SIM = { short: "COMSOL", f: comsol, curve: points(comsol), ...half(comsol, 800) }, WIDE = SIM.right - SIM.left;
const area = (v) => (v / 10).toFixed(1);

/** The two spectra from the project. Widen the model by hand to see what the width explains and what it doesn't. */
export default function Spectrum() {
  const [gamma, setGamma] = useState(GAMMA); // half the model's width
  const [nm, setNm] = useState(null);
  const f = (n) => model(n, gamma), mine = gamma === GAMMA, met = Math.abs(gamma * 2 - WIDE) < 1.5;
  const lines = [{ short: mine ? "Model" : "Yours", f, curve: points(f), left: 800 - gamma, right: 800 + gamma }, SIM];
  const gap = COMSOL.reduce((sum, v, i) => sum + Math.abs(v - f(FROM + i)), 0) / COMSOL.length;
  const point = (e) => {
    const box = e.currentTarget.getBoundingClientRect(), at = Math.round(FROM + (e.clientX - box.left) / box.width * W / RIGHT * 200);
    setNm(at >= 700 && at <= 900 ? at : null);
  };
  return <figure className="spectrum">
    <p className="demo-try">Drag the slider until the dashed curve is as wide as the solid one. My formula drew the dashed one. A full simulation drew the solid one.</p>
    <svg data-print="" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Scattering against wavelength. Both curves peak near 800 nanometres. The simulated curve is wider than the project’s model." onPointerMove={point} onPointerDown={point} onPointerLeave={() => setNm(null)}>
      <line className="axis" x2={RIGHT} y1={FLOOR} y2={FLOOR} />
      {[700, 750, 800, 850, 900].map((n) => <text key={n} className="tick" x={x(n)} y={FLOOR + 26} textAnchor={n === 700 ? "start" : "middle"}>{n}{n === 900 && " nm"}</text>)}
      {lines.map((m, i) => <polyline key={i} className={i ? "full" : "quick"} data-on="" points={m.curve} />)}
      {lines.map((m, i) => <text key={i} className="name" x={RIGHT + 8} y={y(m.f(900)) + (i ? -2 : 16)}>{m.short}</text>)}
      <g className="half"><line x1={x(lines[0].left)} x2={x(lines[0].right)} y1={y(PEAK / 2)} y2={y(PEAK / 2)} />
        <text x={x(800)} y={y(PEAK / 2) + 24} textAnchor="middle">{(gamma * 2).toFixed(0)} nm wide</text></g>
      {nm && <g className="cross"><line x1={x(nm)} x2={x(nm)} y1={TOP - 10} y2={FLOOR} />{lines.map((m, i) => <circle key={i} cx={x(nm)} cy={y(m.f(nm))} r="4.5" />)}</g>}
    </svg>
    <p className="spectrum-read" aria-hidden="true">{nm ? <><b>{nm} nm</b> {lines[0].short} {area(f(nm))}, COMSOL {area(comsol(nm))} thousand nm²</> : "Move across the chart to read both curves."}</p>
    <label className="spectrum-set"><span>Width of the dashed curve <b>{(gamma * 2).toFixed(0)} nm</b>{mine && ", as in my model"}</span><input type="range" min="35" max="70" step="0.1" value={gamma} onChange={(e) => setGamma(Number(e.target.value))} /></label>
    <dl className="spectrum-out">{[["Quality factor", (400 / gamma).toFixed(2), `COMSOL: ${SIM.q.toFixed(2)}`], ["Average gap", area(gap), "thousand nm²"]].map(([what, n, unit]) => <div key={what}><dt>{what}</dt><dd>{n} <span>{unit}</span></dd></div>)}</dl>
    <p className="spectrum-said" role="status">{met ? "The widths match, and more than half the gap is gone. What’s left is shape: the simulated curve stays higher on the long side, and my formula can’t lean."
      : mine ? "My model’s peak is 90 nm wide. The simulation’s is 113 nm. Drag to close the difference." : gamma * 2 < WIDE ? "Still too narrow." : "Now it’s too wide."}</p>
    <div className="pills"><button disabled={mine} onClick={() => setGamma(GAMMA)}>Back to my model</button></div>
    <figcaption>The solid curve is the project’s own COMSOL sweep, 201 wavelengths. The dashed one is centred on the 800 nm target and given COMSOL’s height, as in the validation script. Dragging the width is for exploring, and isn’t a result.</figcaption>
  </figure>;
}
