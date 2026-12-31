// Every number card must sit on a real stat of its own project, and point at a public source file.
import assert from "node:assert/strict";
import { evidence } from "./src/data/evidence.js";
import { work } from "./src/data/content.js";

const owner = { "redacted-city": "RBAC RAG Assistant", "top-speed": "DriveScore", plugins: "Claude Code plugins", "last-bit": "Optic Review Lab", stagerush: "StageRush", "rush-hour": "Rush-hour Lab" };
for (const [id, cards] of Object.entries(evidence)) {
  const project = work.find((w) => w.name === owner[id]);
  assert.ok(project, `no project for ${id}`);
  const values = (project.stats ?? []).map((s) => s.value);
  for (const [value, card] of Object.entries(cards)) {
    assert.ok(values.includes(value), `${id}: no stat ${value}`);
    assert.match(card.src, /^https:\/\/github\.com\/Shrey-Parikh31\/[\w-]+\/blob\/main\//);
    assert.ok(card.vs.length && card.how && card.limit, `${id} ${value}: incomplete`);
    assert.doesNotMatch(JSON.stringify(card), /[\u2013\u2014]/, `${id} ${value}: dash`);
  }
}
console.log("evidence ok");
