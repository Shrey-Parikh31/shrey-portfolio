import { useState } from "react";
import { decode, decodeWhole, VECTORS } from "../data/temperature.mjs";

const hex = (n) => n.toString(16).toUpperCase().padStart(2, "0");
const degrees = (n) => `${String(n).replace("-", "−")} °C`;

/** Two bytes off the sensor, decoded twice: by the edit that looks fine and by the one that passes. */
export default function Decoder() {
  const [bytes, setBytes] = useState([0xff, 0xff]);
  const [msb, lsb] = bytes;
  const right = decode(msb, lsb), wrong = decodeWhole(msb, lsb);
  const flip = (i, bit) => setBytes((b) => b.map((v, k) => (k === i ? v ^ (1 << bit) : v)));
  return <figure className="decoder">
    <div className="decoder-bits" data-print="">
      {bytes.map((byte, i) => <div key={i} role="group" aria-label={i ? "Second byte" : "First byte"}>
        <p>{i ? "Second byte" : "First byte"} <b>{hex(byte)}</b></p>
        {[7, 6, 5, 4, 3, 2, 1, 0].map((bit) => <button key={bit} aria-pressed={Boolean(byte >> bit & 1)} aria-label={`Bit ${bit}`} onClick={() => flip(i, bit)}>{byte >> bit & 1}</button>)}
      </div>)}
    </div>
    <dl className="decoder-read" aria-live="polite">
      <div data-wrong={wrong !== right || undefined}><dt>Whole number</dt><dd>{degrees(wrong)}</dd></div>
      <div><dt>The fix</dt><dd>{degrees(right)}</dd></div>
    </dl>
    <details className="proof-extra"><summary>Compare the code</summary>
      <pre className="diff"><code>{"int32_t counts = (int32_t)msb * 256 + lsb;\nif (counts >= 32768)\n    counts -= 65536;\n"}<del>{"return counts / 256;"}</del>{"\n"}<ins>{"return counts / 256.0;"}</ins></code></pre>
      <p>For {hex(msb)} {hex(lsb)}, counts is {String(right * 256).replace("-", "−")}. The first line drops the fraction and gives {degrees(wrong)}. The second keeps it and gives {degrees(right)}.</p>
    </details>
    <table>
      <caption>Dividing as whole numbers compiles fine. Six tests show what it loses.</caption>
      <thead><tr><th scope="col">Bytes</th><th scope="col">Should read</th><th scope="col">Whole number</th><th scope="col">The fix</th></tr></thead>
      <tbody>{VECTORS.map(([m, l, want]) => {
        const held = decodeWhole(m, l) === want;
        return <tr key={`${m}-${l}`} data-on={(m === msb && l === lsb) || undefined}>
          <th scope="row"><button onClick={() => setBytes([m, l])}>{hex(m)} {hex(l)}</button></th>
          <td>{degrees(want)}</td><td data-wrong={!held || undefined}>{held ? "Pass" : "Fail"}</td><td>{decode(m, l) === want ? "Pass" : "Fail"}</td>
        </tr>;
      })}</tbody>
    </table>
    <figcaption>Flip a bit or pick a test. The sums are the repository’s C function, rewritten in JavaScript so they run here.</figcaption>
  </figure>;
}
