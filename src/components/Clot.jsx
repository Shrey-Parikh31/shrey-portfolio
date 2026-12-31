import { useMemo, useState } from "react";
import { measure, MINUTES, MM, readPicture, width } from "../data/clot.mjs";

const W = 900, H = 378;
const CHARTS = [
  ["Typical", { start: 7, strength: 60, loss: 4 }],
  ["Slow to start", { start: 17, strength: 54, loss: 3 }],
  ["Weak clot", { start: 9, strength: 34, loss: 6 }],
  ["Breaks down early", { start: 7, strength: 56, loss: 38 }],
];
const KNOBS = [["start", "Clot starts", 3, 18, "min"], ["strength", "Clot strength", 24, 78, "mm"], ["loss", "Breakdown", 0, 60, "%"]];

/** Draws a tracing as a plain picture, then forgets how it was drawn and measures the picture. */
function scan(chart) {
  const page = document.createElement("canvas"); page.width = W; page.height = H;
  const g = page.getContext("2d", { willReadFrequently: true });
  g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.strokeStyle = "#000"; g.lineWidth = 2;
  for (const side of [-1, 1]) {
    g.beginPath();
    for (let x = 0; x <= W; x++) g.lineTo(x, H / 2 + side * width(x / W * MINUTES, chart) / MM * H / 2);
    g.stroke();
  }
  return { points: readPicture(g.getImageData(0, 0, W, H)), image: page.toDataURL() };
}

export default function Clot() {
  const [chart, setChart] = useState(CHARTS[0][1]);
  const [step, setStep] = useState(2);
  const { image, edges, read } = useMemo(() => {
    const { points, image } = scan(chart);
    const edge = (side) => points.map((p, x) => (p[side] < 0 ? "" : `${x},${p[side]}`)).join(" ");
    return { image, edges: [edge("top"), edge("bottom")], read: { ...measure(points), half: (t) => points[Math.min(W - 1, Math.round(t / MINUTES * W))].mm / MM * H / 2 } };
  }, [chart]);
  const at = (t) => t / MINUTES * W, start = at(read.r);
  return <figure className="clot">
    <p className="demo-try">Pick a clot or drag a slider. It then reads the numbers back from the picture alone.</p>
    <div className="pills scan-steps" role="group" aria-label="Reading the chart">
      {["Source image","Recovered outline","Measurements"].map((name,i)=>
        <button key={i} aria-pressed={step===i} onClick={()=>setStep(i)}>{name}</button>)}
    </div>
    <svg data-print="" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={["Simulated chart image","Detected edges","Four measurements on the chart"][step]}>
      {/* Only the pixels the scan found, drawn back. */}
      {step===0 && <image href={image} width={W} height={H} />}
      {step!==0 && edges.map((points, i) => <polyline key={i} points={points} />)}
      {step===2 && <g><line x2={start} y1={H / 2} y2={H / 2} /><text x={start / 2 - 8} y={H / 2 - 12}>R</text>
      {[["K", read.r + read.k], ["MA", read.peak], ["LY30", read.peak + 30]].map(([name, t]) => <g key={name}>
        <line data-widest={name === "MA" ? "" : undefined} x1={at(t)} x2={at(t)} y1={H / 2 - read.half(t)} y2={H / 2 + read.half(t)} /><text x={at(t) + 9} y={H / 2 + 7}>{name}</text>
      </g>)}</g>}
    </svg>
    {step===2 ? <dl className="clot-read" aria-live="polite">{[
      ["R", read.r, "min", "until a clot starts"], ["K", read.k, "min", "to get going"], ["MA", read.ma, "mm", "at its strongest"], ["LY30", read.ly30, "%", "lost 30 minutes later"],
    ].map(([name, value, unit, means]) => <div key={name}><dt>{name}</dt><dd><b>{value.toFixed(1)}</b> {unit}<span>{means}</span></dd></div>)}</dl> : <p className="clot-explain">{step===0 ? "All it has is a picture, 900 pixels across. It has no readings to look up." : "It walks across one column at a time and keeps the first and last dark pixel. The gap between them is the width of the clot at that moment."}</p>}
    {step===2 && <p className="clot-said">You set the strength to <b>{chart.strength} mm</b>. It read <b>{read.ma.toFixed(1)} mm</b> off the picture.</p>}
    <div className="pills" role="group" aria-label="Example charts">{CHARTS.map(([name, set]) => <button key={name} aria-pressed={set === chart} onClick={() => setChart(set)}>{name}</button>)}</div>
    <div className="clot-knobs">{KNOBS.map(([key, label, min, max, unit]) => <label key={key}><span>{label} <b>{chart[key]} {unit}</b></span>
      <input type="range" min={min} max={max} value={chart[key]} onChange={(e) => setChart({ ...chart, [key]: Number(e.target.value) })} /></label>)}</div>
    <figcaption>A sketch of the idea, made for this page with invented curves. It draws the chart as a picture, then measures that picture column by column. No patient data, and not the capstone’s code.</figcaption>
  </figure>;
}
