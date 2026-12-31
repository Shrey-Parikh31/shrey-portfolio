import { useState } from "react";
import Decoder from "./Decoder";
import { buggy, check, PATCHES } from "../data/review.mjs";

const minus = (n) => String(n).replace("-", "−");

/** Review the repository's own test patches, then see each one run on its examples. */
export default function Review() {
  const [bits, setBits] = useState(true); // the bits come first: the book’s cover lands on them
  const [at, setAt] = useState(0);
  const [said, setSaid] = useState({}); // patch number to "has a bug"
  const patch = PATCHES[at], bug = buggy(patch), answered = at in said;
  const done = Object.keys(said).length, right = PATCHES.filter((p, i) => i in said && said[i] === buggy(p)).length;
  return <figure className="review">
    <p className="demo-try">{bits ? "Flip a bit and see how one missing “.0” breaks the temperature. Then judge eight more changes: some are fine, some aren’t." : "Someone changed one piece of code. It still compiles, but is it still right? You decide, eight times."}</p>
    <div className="pills" role="group" aria-label="What to try">{["Flip the bits", "Spot the bug"].map((name, i) => <button key={name} aria-pressed={bits === !i} onClick={() => setBits(!i)}>{name}</button>)}</div>
    {bits ? <Decoder /> : <>
      <div className="review-at" role="group" aria-label="Patch">{PATCHES.map((p, i) => <button key={p.id} aria-pressed={i === at} aria-label={`Patch ${i + 1}${i in said ? (said[i] === buggy(p) ? ", you were right" : ", you were wrong") : ""}`} data-said={i in said ? (said[i] === buggy(p) ? "right" : "wrong") : undefined} onClick={() => setAt(i)}>{i + 1}</button>)}</div>
      <p className="review-rule"><span>What it should do</span>{patch.rule}</p>
      <pre className="diff" tabIndex="0" aria-label={`The change to ${patch.fn}`}><code>{`${patch.fn}(${patch.args.join(", ")})\n`}{patch.before.split("\n").map((l) => <del key={l}>{l}{"\n"}</del>)}<ins>{patch.after}</ins></code></pre>
      <div className="rush-act">{answered
        ? <button onClick={() => setAt((at + 1) % PATCHES.length)}>{at === PATCHES.length - 1 ? "Back to the first" : "Next one"}</button>
        : [["Looks right", false], ["Has a bug", true]].map(([name, v]) => <button key={name} onClick={() => setSaid({ ...said, [at]: v })}>{name}</button>)}</div>
      <div className="review-out" role="status">{answered && <>
        <p><b>{said[at] === bug ? "You got it. " : "Not this time. "}{bug ? "It has a bug." : "It’s fine."}</b> {patch.why}</p>
        <ul>{check(patch).map(({ args, want, got }) => <li key={args.join()} data-wrong={got !== want || undefined}><code>{patch.fn}({args.map(minus).join(", ")})</code><span>{got === want ? `${minus(got)}, right` : `gives ${minus(got)}, should be ${minus(want)}`}</span></li>)}</ul>
      </>}</div>
      <p className="review-score">{done ? <>You: <b>{right} of {done}</b>. A live AI reviewer: <b>8 of 8</b>. The compiler alone: <b>no bugs found</b>.</> : "All eight compile. A live AI reviewer got all eight right."}</p>
      <figcaption>These are the repository’s own eight test patches. The new code is rewritten in JavaScript so the examples run here. The AI reviewer saw each patch without the answers.</figcaption>
    </>}
  </figure>;
}
