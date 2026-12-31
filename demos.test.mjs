// Run: node demos.test.mjs. Checks the logic behind the interactive demos.
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { decode, decodeWhole, VECTORS } from "./src/data/temperature.mjs";
import { level, line, toast } from "./src/data/meter.mjs";
import { COMSOL, comsol, FROM, GAMMA, half, model, PEAK } from "./src/data/spectrum.mjs";
import { CONFIG, makeDetector } from "./src/data/detector.mjs";
import { linear, toG } from "./src/data/motion.mjs";
import { keywords, matches } from "./src/data/search.js";
import { directory } from "./src/data/directory.js";
import { pieces, tones } from "./src/components/bookCovers.js";
import { kinds, places } from "./src/data/skills.mjs";
import { LIMIT, RULES, SENT } from "./src/data/seats.mjs";
import { buggy, PATCHES } from "./src/data/review.mjs";
import { DRIVES } from "./src/data/drives.mjs";
import { sell } from "./src/data/shop.mjs";
import { admit, admitPolite, DOORS, rush, traffic } from "./src/data/door.mjs";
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
for (const [q, want] of [["backend", "DriveScore Cloud"], ["front-end", "AI Classroom Assistant"], ["machine learning", "RBAC RAG Assistant"], ["infrastructure", "DriveScore Cloud"], ["infrastructure", "Rush-hour Lab"], ["ai", "Rush-hour Lab"], ["embedded systems", "Optic Review Lab"], ["research", "Photonics Inverse Design"]]) assert(find(q).includes(want), `${q}: ${find(q)}`);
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
// The review patches: four pass every example, and four fail at least one.
assert.equal(PATCHES.filter(buggy).map((p) => p.id).sort().join(), "H01,H03,H05,H07");
// Photonics: the project's model and COMSOL keep their published quality factors, and widening the model to COMSOL's width still leaves a gap.
{
  const wide = (f) => half(f, 800), gap = (g) => COMSOL.reduce((a, v, i) => a + Math.abs(v - model(FROM + i, g)), 0) / COMSOL.length;
  assert.equal(wide(model).q.toFixed(2), "8.85"); assert.equal(wide(comsol).q.toFixed(2), "7.08");
  assert(gap(56.5) < gap(GAMMA) / 2 && gap(56.5) > 40);
}
// The ready-made drives: at the app's settings they score 100, 60 and 90, and each setting changes something.
{
  const run = ({ g }, cfg) => { const d = makeDetector({ ...CONFIG, ...cfg }); d({ x: 0, y: 0, z: 1 }, 0); return g.filter((y, i) => d({ x: 0, y, z: 1 }, (i + 1) * 100)).length; };
  assert.deepEqual(DRIVES.map((d) => run(d)), [0, 4, 1]);
  assert(run(DRIVES[0], { threshold: .15 }) >= 3);
  assert(run(DRIVES[2], { debounceMs: 0 }) > 1);
}
// The seat lock: every seat sold once and every fan counted, whatever the crowd. Without it, some seats go twice.
for (const fans of [50, 500, 2000]) for (const lock of [true, false]) {
  const seats = Array.from({ length: 180 }, (_, i) => i), { rounds, missed } = sell(seats, fans, lock), sold = rounds.flat();
  assert.equal(new Set(sold.map(([s]) => s)).size, sold.length);
  assert.equal(sold.reduce((a, [, n]) => a + n, 0) + missed, fans);
  if (lock) { assert.equal(sold.length, Math.min(180, fans)); assert(sold.every(([, n]) => n === 1)); }
  else if (fans > 50) assert(sold.some(([, n]) => n > 1));
}
// The RBAC recordings: nobody sees a file above their clearance, however they ask, and a refusal never names it.
{
  const replay = JSON.parse(readFileSync("src/data/replay.json", "utf8"));
  const may = { student: ["enrollment.md", "grading.md"], staff: ["enrollment.md", "grading.md", "incident-response.md"], admin: ["enrollment.md", "grading.md", "incident-response.md", "salary-bands.md"] };
  for (const { q, roles } of replay) for (const [role, { outcome, source, passage }] of Object.entries(roles)) {
    if (source) assert(may[role].includes(source), `${role} read ${source}: ${q}`);
    if (role !== "admin") assert(!passage.includes("$78,000"), q);
    assert.equal(outcome === "answer", Boolean(source), q);
  }
  assert(replay.filter((r) => r.attack).every((r) => r.roles.student.outcome !== "answer"));
}
// The recorded runs: 60 moments, never more than 16 seats, and every request either answered or turned away.
for (const { name, runs } of RULES) for (const { greg, others, refused, answered } of runs) {
  for (const list of [greg, others, refused]) assert.equal(list.length, 60, name);
  assert(greg.every((g, i) => g + others[i] <= LIMIT), name);
  assert.equal(refused.reduce((a, b) => a + b) + answered.others, SENT.others, name);
}
assert.deepEqual(RULES.map(({ runs }) => runs.reduce((n, r) => n + r.answered.others, 0)), [219, 292], "the README's totals");
// The same cases as the gateway's own tests, then the simulation against the 68% and 90% it was built to match.
const fill = (who, held, rule) => { while (rule(who, held, 16)) held[who]++; return held[who]; };
assert.equal(fill(0, [0, 0, 0, 0], admit), 13);
assert.equal(fill(0, [0, 1, 1, 1], admitPolite), 11);
assert.equal(fill(1, [11, 1, 1, 1], admitPolite), 3);
assert(!admitPolite(1, [8, 4, 1, 1], 16) && admitPolite(2, [8, 4, 1, 1], 16) && !admitPolite(1, [11, 3, 0, 1], 16) && !admit(0, [4, 4, 4, 4], 16));
const simulated = DOORS.map(({ rule }) => {
  let sent = 0, answered = 0;
  for (let seed = 1; seed <= 300; seed++) { const r = rush(traffic(4, seed), rule, 16); sent += r.sent.others; answered += r.answered.others; assert(r.greg.every((g, i) => g + r.others[i] <= 16)); }
  return Math.round(answered / sent * 100);
});
assert.deepEqual(simulated, [60, 69, 92], "the caption's simulated averages");
// Skills page: every skill listed is used somewhere, and every skill used is listed once.
{
  const listed = kinds.flatMap(([, s]) => s), used = new Set(places.flatMap((p) => p.uses));
  assert.equal(new Set(listed).size, listed.length, "a skill is listed twice");
  assert.deepEqual([...used].filter((s) => !listed.includes(s)), [], "used but not listed");
  assert.deepEqual(listed.filter((s) => !used.has(s)), [], "listed but never used");
}
console.log("demos ok");
