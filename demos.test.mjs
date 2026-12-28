// Run: node demos.test.mjs. Checks the logic behind the interactive demos.
import assert from "node:assert";
import { decode, decodeWhole, VECTORS } from "./src/data/temperature.mjs";
import { level, line, toast } from "./src/data/meter.mjs";
import { COMSOL, comsol, half, model, PEAK } from "./src/data/spectrum.mjs";
import { CONFIG, makeDetector } from "./src/data/detector.mjs";
import { linear, toG } from "./src/data/motion.mjs";
import { keywords, matches } from "./src/data/search.js";
import { directory } from "./src/data/directory.js";
import { pieces, tones } from "./src/components/bookCovers.js";
import { kinds, places } from "./src/data/skills.mjs";
import { measure, MINUTES, MM, readPicture, width } from "./src/data/clot.mjs";

for (const [m, l, want] of VECTORS) assert.equal(decode(m, l), want);
assert.equal(VECTORS.filter(([m, l, want]) => decodeWhole(m, l) === want).length, 2, "whole-number division passes only the two whole readings");

assert.equal(line(62, 200000), "Context 62% (124k of 200k tokens)"); // the README's example
assert.deepEqual([49, 50, 74, 75].map(level), [0, 1, 1, 2]);
assert.match(toast(75), /handoff/);

// Draw a tracing into raw pixels, read it back, and expect what went in.
const w = 900, h = 378;
for (const set of [{ start: 6, strength: 60, loss: 4 }, { start: 14, strength: 38, loss: 25 }, { start: 7, strength: 56, loss: 38 }, { start: 3, strength: 76, loss: 0 }]) {
  const data = new Uint8Array(w * h * 4).fill(255);
  for (let x = 0; x < w; x++) {
    const half = width(x / w * MINUTES, set) / MM * h / 2;
    for (const y of [h / 2 - half, h / 2 + half]) data[(Math.round(y) * w + x) * 4] = 0;
  }
  const got = measure(readPicture({ data, width: w, height: h }));
  assert(Math.abs(got.ma - set.strength) < .6, `MA ${got.ma}`);
  assert(got.r > set.start && got.r < set.start + 1.2, `R ${got.r}`);
  assert(Math.abs(got.ly30 - set.loss) < 1.5, `LY30 ${got.ly30} for ${set.loss}`);
}
// The published quality factors come back out of the exported sweep and the model's curve.
assert.equal(COMSOL.length, 201);
assert.equal(COMSOL.indexOf(PEAK) + 700, 800);
assert.equal(half(comsol, 800).q.toFixed(2), "7.08");
assert.equal(half(model, 800).q.toFixed(2), "8.85");

// What a recruiter might type.
const all = directory.flatMap((g) => g.projects.map((p) => ({ title: p.title, text: keywords(p, g.group) })));
const find = (q) => all.filter((p) => matches(q, p.text)).map((p) => p.title);
assert(matches("résumé", "Resume PDF cv"));
for (const [q, want] of [["backend", "DriveScore Cloud"], ["front-end", "AI Classroom Assistant"], ["machine learning", "RBAC RAG Assistant"], ["infrastructure", "DriveScore Cloud"], ["embedded systems", "Optic Review Lab"], ["research", "Photonics Inverse Design"]]) assert(find(q).includes(want), `${q}: ${find(q)}`);
assert(find("accessibility").length, "accessibility finds nothing");
assert.deepEqual(find("zzz"), []);

// The flight pairs pieces by position, so a drawing must keep its count however it is being played with.
for (const id of Object.keys(tones)) for (const live of [{ p: .4 }, { p: 1, x: 200, y: 90, v: 1, t: 3 }]) assert.equal(pieces(id, live).length, pieces(id).length, id);
// A phone held still is quiet however it is tilted. One shove is one event, and the line drawn for it is the number reported.
for (const down of [{ x: 0, y: 0, z: 9.81 }, { x: 0, y: 9.81, z: 0 }, { x: 4, y: -6, z: 6.6 }]) for (const way of [1, -1]) {
  const detect = makeDetector(), pull = linear(), hits = [];
  for (let i = 0; i < 40; i++) {
    const s = toG({ ...down, y: down.y + (i === 20 ? way * 7 : 0) }), g = pull(s), hit = detect(s, i * 100);
    if (hit) hits.push([i, hit.type, hit.g === +Math.abs(g).toFixed(2), Math.sign(g)]);
    else assert(Math.abs(g) < CONFIG.threshold);
  }
  assert.deepEqual(hits, [[20, way > 0 ? "harsh_accel" : "harsh_brake", true, way]]);
}
// Skills page: every skill listed is used somewhere, and every skill used is listed once.
{
  const listed = kinds.flatMap(([, s]) => s), used = new Set(places.flatMap((p) => p.uses));
  assert.equal(new Set(listed).size, listed.length, "a skill is listed twice");
  assert.deepEqual([...used].filter((s) => !listed.includes(s)), [], "used but not listed");
  assert.deepEqual(listed.filter((s) => !used.has(s)), [], "listed but never used");
}
console.log("demos ok");
