import { useState } from "react";
import { comsol, COMSOL, FROM, half, model, PEAK } from "../data/spectrum.mjs";

const W = 640, H = 340, TOP = 24, FLOOR = 296, RIGHT = 548;
const x = (nm) => (nm - FROM) / 200 * RIGHT, y = (v) => FLOOR - v / PEAK * (FLOOR - TOP);
const wave = COMSOL.map((_, i) => FROM + i);
const points = (f) => wave.map((nm) => `${x(nm).toFixed(1)},${y(f(nm)).toFixed(1)}`).join(" ");
const MODELS = [
  { name: "Analytical model", short: "Model", f: model, curve: points(model), ...half(model, 800) },
  { name: "COMSOL simulation", short: "COMSOL", f: comsol, curve: points(comsol), ...half(comsol, 800) },
];
const area = (v) => (v / 10).toFixed(1);

/** The two spectra from the project, and the width that tells them apart. */
export default function Spectrum() {
  const [pick, setPick] = useState(1);
  const [nm, setNm] = useState(null);
  const on = MODELS[pick], wide = on.right - on.left;
  const point = (e) => {
    const box = e.currentTarget.getBoundingClientRect(), at = Math.round(FROM + (e.clientX - box.left) / box.width * W / RIGHT * 200);
    setNm(at >= 700 && at <= 900 ? at : null);
  };
  return <figure className="spectrum">
    <svg data-print="" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Scattering against wavelength. Both curves peak at 800 nanometres. The COMSOL curve is wider." onPointerMove={point} onPointerDown={point} onPointerLeave={() => setNm(null)}>
      <line className="axis" x2={RIGHT} y1={FLOOR} y2={FLOOR} />
      {[700, 750, 800, 850, 900].map((n) => <text key={n} className="tick" x={x(n)} y={FLOOR + 26} textAnchor={n === 700 ? "start" : "middle"}>{n}{n === 900 && " nm"}</text>)}
      {MODELS.map((m, i) => <polyline key={m.name} className={i ? "full" : "quick"} data-on={i === pick || undefined} points={m.curve} />)}
      {MODELS.map((m) => <text key={m.name} className="name" x={RIGHT + 8} y={y(m.f(900)) + 5}>{m.short}</text>)}
      <g className="half" key={pick}><line x1={x(on.left)} x2={x(on.right)} y1={y(PEAK / 2)} y2={y(PEAK / 2)} />
        <text x={x(800)} y={y(PEAK / 2) + 24} textAnchor="middle">{wide.toFixed(0)} nm wide</text></g>
      {nm && <g className="cross"><line x1={x(nm)} x2={x(nm)} y1={TOP - 10} y2={FLOOR} />{MODELS.map((m) => <circle key={m.name} cx={x(nm)} cy={y(m.f(nm))} r="4.5" />)}</g>}
    </svg>
    <p className="spectrum-read" aria-hidden="true">{nm ? <><b>{nm} nm</b> Model {area(model(nm))}, COMSOL {area(comsol(nm))} thousand nm²</> : "Move across the chart to read both curves."}</p>
    <div className="pills" role="group" aria-label="Measure the width of">{MODELS.map((m, i) => <button key={m.name} aria-pressed={i === pick} onClick={() => setPick(i)}>{m.name}</button>)}</div>
    <p className="spectrum-q" aria-live="polite">Quality factor = 800 nm ÷ {wide.toFixed(1)} nm = <b>{on.q.toFixed(2)}</b></p>
    <figcaption>The COMSOL curve is the project’s own sweep, 201 wavelengths. The model’s curve is centred on the 800 nm design target and given COMSOL’s height, as in the validation script, so compare the widths and not the peaks.</figcaption>
  </figure>;
}
