// Run: node contrast.test.mjs. Reads the section palettes out of index.css and fails if any text drops below WCAG AA.
import assert from "node:assert";
import { readFileSync } from "node:fs";
const css = readFileSync(new URL("./src/index.css", import.meta.url), "utf8");
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lin = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const soft = Number(css.match(/--soft: color-mix\(in srgb, var\(--ink\) (\d+)%/)[1]) / 100;
const palettes = [...css.matchAll(/\[data-on="(\w+)"\]\s*\{ --ground: (#\w{6}); --ink: (#\w{6}); --accent: (#\w{6});/g)];
assert.equal(palettes.length, 11, "expected eleven section palettes");
const check = (name, fg, bg) => assert(ratio(fg, bg) >= 4.5, `${name}: ${ratio(fg, bg).toFixed(2)} < 4.5`);
for (const [, name, g, i, a] of palettes) {
  const [ground, ink, accent] = [g, i, a].map(rgb);
  check(`${name} text`, ink, ground);
  check(`${name} secondary`, ink.map((v, k) => v * soft + ground[k] * (1 - soft)), ground);
  check(`${name} accent`, accent, ground);
}
for (const [name, fg, bg] of [["file", "#17181a", "#eceae4"], ["file note", "#55565a", "#eceae4"], ["withheld", "#b3261a", "#eceae4"], ["failed test", "#ffa08f", "#0f2e2b"], ["tracker", "#ff6a58", "#1b0c0a"], ["tracker label", "#f6ece9", "#3b1512"],
  ["meter green", "#5fce6b", "#1f1e1d"], ["meter yellow", "#f0c24b", "#1f1e1d"], ["meter red", "#ff7b72", "#1f1e1d"], ["window note", "#a8a49c", "#2a2926"]]) check(name, rgb(fg), rgb(bg));
console.log("contrast ok");
