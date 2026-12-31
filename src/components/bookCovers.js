import { width } from "../data/clot.mjs";
import { RULES } from "../data/seats.mjs";

// Ground, ink, accent. Grounds match what the book opens onto (index.css; RBAC matches its paper file), so it opens into its own colour.
export const tones = {
  "redacted-city": ["#eceae4", "#191a1c", "#b3261a"],
  stagerush: ["#3a0d14", "#fbefe6", "#ffb454"],
  "rush-hour": ["#25290f", "#f4f3e4", "#d9e06c"],
  "margin-notes": ["#e8edf2", "#14233f", "#1d4ed8"],
  "top-speed": ["#d5ddd6", "#101512", "#a82a16"],
  "last-bit": ["#0f2e2b", "#eaf5f1", "#7fe0c3"],
  plugins: ["#2f1f17", "#f8efe8", "#f2a97e"],
  "clot-curve": ["#f1e2df", "#2a1114", "#a3202c"],
};

// Where the drawing sits on the 512 by 704 cover, and the units it is drawn in.
export const PRINT = { x: 39, y: 286, w: 435, h: 235, across: 480, down: 250 };
export const STEPS = 121;

const clamp = (t) => Math.min(1, Math.max(0, t));
const ease = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;
const along = (f) => Array.from({ length: STEPS }, (_, i) => f(i / (STEPS - 1)));

/**
 * A cover's drawing as separate pieces, so each one can move, and later fly to its place in the demo.
 * A piece is a rectangle { x, y, w, h } (outlined when it has `line`), a curve { pts, line } or words { text, x, y }.
 * `live`: p, how far the cover has woken (0 to 1); x and y, the pointer in print units; v, its speed (0 to 1); t, seconds.
 * The number and order of pieces never changes for a book. landings.js counts on that.
 */
export function pieces(id, { p = 0, x: px = null, y: py = null, v = 0, t = 0 } = {}) {
  const [paper, ink, accent] = tones[id], s = ease(p);
  // With no pointer on the cover (keyboard, or its name below) the drawing plays through once by itself.
  const mx = px ?? mix(-60, 300, p), my = py ?? 125;

  if (id === "redacted-city") {
    // What a student may read shows itself. The red line never lifts.
    const lines = [[300, "Course Enrollment"], [218], [385, "Grading and Academic Standing"], [260], [334], [175]];
    const open = lines.map(([, words], i) => (words ? ease(clamp(p * 1.5 - i * .25)) : 0));
    return [
      ...lines.filter(([, words]) => words).map(([, text], i) => ({ text, x: 36, y: 45 + i * 62, size: 21, c: ink, a: open[i * 2] })),
      ...lines.map(([w], i) => {
        const refuse = i === 3 ? Math.sin(s * Math.PI * 3) * 5 * (1 - s) : 0;
        return { x: 36 + w * open[i] + refuse, y: 32 + i * 31, w: w * (1 - open[i]), h: 12, c: i === 3 ? accent : ink, a: 1 };
      }),
    ];
  }
  if (id === "margin-notes") {
    // Twelve notes trade places, like a page being put in order.
    const swap = [4, 2, 1, 7, 0, 9, 10, 3, 11, 5, 6, 8];
    return Array.from({ length: 12 }, (_, i) => {
      const at = (k) => [32 + (k % 4) * 109, 25 + Math.floor(k / 4) * 72], [x0, y0] = at(i), [x1, y1] = at(swap[i]);
      const go = ease(clamp(p * 1.35 - (i % 4) * .1)), arc = Math.sin(go * Math.PI) * 14;
      const x = mix(x0, x1, go), y = mix(y0, y1, go) - arc, c = i === 5 ? accent : ink;
      return [{ x, y, w: 2, h: 46, c, a: 1 }, ...[0, 1, 2, 3].map((j) => ({ x: x + 8, y: y + 3 + j * 10, w: mix(46 + ((i + j) * 17) % 36, 78 - j * 13, go), h: 2, c, a: 1 }))];
    }).flat();
  }
  if (id === "last-bit") {
    // FF FF: every bit set, and the last one is the fraction that gets lost. Bits near the pointer turn over.
    const near = Math.min(153, Math.max(83, my)); // Anywhere on the cover reaches the nearest row.
    return Array.from({ length: 16 }, (_, i) => {
      const x = 32 + (i % 8) * 53, y = 62 + Math.floor(i / 8) * 70, last = i === 15;
      const turn = s * clamp(1.5 - Math.hypot(mx - x - 21, near - y - 21) / 62) * Math.PI;
      const tall = Math.max(.04, Math.abs(Math.cos(turn))), zero = turn > Math.PI / 2, cy = y + 21;
      return [
        { x: x + (last ? 0 : 1), y: cy - (last ? 21 : 20) * tall, w: last ? 42 : 40, h: (last ? 42 : 40) * tall, c: last ? accent : ink, a: 1, line: last && !zero ? 0 : 2 },
        { x: x + (zero ? 14 : 19), y: cy - 9 * tall, w: zero ? 14 : 4, h: 18 * tall, c: last ? (zero ? accent : paper) : ink, a: last ? s : 1, line: zero ? 3 : 0 },
      ];
    }).flat();
  }
  if (id === "top-speed") {
    // Three drives. The faster the pointer moves, the rougher the road.
    return [0, 1, 2].map((j) => ({ c: j === 0 ? accent : ink, a: j === 2 ? .42 : 1, line: 2, pts: along((k) => {
      const x = k * 480, middle = mix(260 + j * 28, mx, s * .8);
      const bump = Math.sin(x * .43 + j - t * 9) * (35 * (1 - .55 * s) + 46 * v * s) * Math.exp(-((x - middle) ** 2) / (1100 + 5200 * v * s));
      return [x, 60 + j * 65 + Math.sin(x * .11 + j - t * 2) * 4 + bump];
    }) }));
  }
  if (id === "plugins") {
    const on = p ? (py === null ? Math.round(mix(2, 4, s)) : Math.min(4, Math.max(0, Math.round((py - 28) / 37)))) : 2;
    return [
      { x: 37, y: 224, w: 406, h: 3, c: ink, a: 1 }, { x: 37, y: 220, w: 252 + s * 110, h: 10, c: accent, a: 1 },
      ...[0, 1, 2, 3, 4].flatMap((i) => [
        { x: 37, y: 22 + i * 37, w: 13, h: 13, c: i === on ? accent : ink, a: 1, line: 2 },
        { x: 40, y: 25 + i * 37, w: 7, h: 7, c: accent, a: i === on ? 1 : 0 },
        { x: 64, y: 27 + i * 37, w: 100 + (i * 57) % 220, h: 4, c: ink, a: i === on ? 1 : mix(1, .55, s) },
      ]),
    ];
  }
  if (id === "clot-curve") {
    const curve = (side, upto = 1) => along((k) => [20 + k * 440, 125 + side * width(Math.min(k, upto) * 75, { start: 9, strength: 62, loss: 26 }) * 1.5]);
    // A pale copy stays while the pen goes over it again.
    const pen = p ? s : 1, pale = mix(1, .2, clamp(p * 5));
    return [
      ...[-1, 1].map((side) => ({ pts: curve(side), line: 3, c: ink, a: p ? pale : 0 })),
      ...[-1, 1].map((side) => ({ pts: curve(side).map(([x, y], i, all) => (i / (STEPS - 1) <= pen ? [x, y] : all[Math.floor(pen * (STEPS - 1))])), line: 3, c: ink, a: 1 })),
      { x: 212.2, y: 125 - 93 * clamp(p ? s * 2.4 - 1 : 1), w: 3, h: 186 * clamp(p ? s * 2.4 - 1 : 1), c: accent, a: 1 },
    ];
  }
  if (id === "stagerush") {
    // A house of 96 seats fills as the cover wakes. The seat under the pointer is held for one fan, never two.
    const seats = Array.from({ length: SEATS }, (_, i) => seat(i));
    const held = !p ? -1 : seats.reduce((best, at, i) => (Math.hypot(at.x + 9 - mx, at.y + 7 - my) < Math.hypot(seats[best].x + 9 - mx, seats[best].y + 7 - my) ? i : best), 0);
    return [
      { x: 120, y: 12, w: 240, h: 7, c: ink, a: 1 },
      ...seats.map(({ x, y }, i) => {
        const sold = (i * 37) % SEATS / SEATS < s;
        return { x, y, w: 18, h: 14, c: i === held ? accent : ink, a: 1, line: sold || i === held ? 0 : 2 };
      }),
    ];
  }
  if (id === "rush-hour") {
    // The recorded run. The pointer sweeps it from the first rule to the polite one, and the refusals above the line clear.
    const front = px ?? mix(-40, 520, s), reach = px === null ? 1 : s;
    return RULES[0].runs[0].greg.flatMap((_, i) => {
      const x = 31 + i * 7, go = reach * ease(clamp((front - x) / 60 + .5)), of = (who) => mix(RULES[0].runs[0][who][i], RULES[1].runs[0][who][i], go);
      const others = of("others") * 11, greg = of("greg") * 11, no = of("refused") * 8;
      return [{ x, y: 228 - others, w: 5, h: others, c: ink, a: 1 }, { x, y: 228 - others - greg, w: 5, h: greg, c: ink, a: .42 }, { x, y: 44 - no, w: 5, h: no, c: accent, a: 1 }];
    });
  }
  throw new Error(`No cover drawing for ${id}`);
}

// Six rows of sixteen that curve around the stage, with an aisle down the middle.
export const SEATS = 96;
export function seat(i) {
  const row = Math.floor(i / 16), col = i % 16;
  return { row, col, x: 25 + col * 26 + (col > 7 ? 14 : 0), y: 48 + row * 32 + (1 - ((col - 7.5) / 7.5) ** 2) * 10 };
}

/** Draws pieces in whatever units the context is already in. */
export function drawPieces(g, list, weight = 1) {
  g.lineJoin = "round";
  for (const { x, y, w, h, pts, text, size, line, c, a } of list) {
    if (a < .01) continue;
    g.globalAlpha = a; g.fillStyle = g.strokeStyle = c; g.lineWidth = line * weight;
    if (text) { g.font = `560 ${size}px Archivo`; g.fillText(text, x, y); }
    else if (pts) { g.beginPath(); for (const [px, py] of pts) g.lineTo(px, py); g.stroke(); }
    else if (line) g.strokeRect(x, y, w, h);
    else g.fillRect(x, y, w, h);
  }
  g.globalAlpha = 1;
}

/** Repaints only the drawing. It has its own area, so it can move independently of the type. */
export function paintArt(canvas, u, live) {
  const g = canvas.getContext("2d");
  g.save(); g.translate(PRINT.x, PRINT.y); g.scale(PRINT.w / PRINT.across, PRINT.h / PRINT.down);
  g.beginPath(); g.rect(0, 0, PRINT.across, PRINT.down); g.clip();
  g.fillStyle = tones[u.id][0]; g.fillRect(0, 0, PRINT.across, PRINT.down);
  if (live) drawPieces(g, pieces(u.id, live));
  g.restore();
}

/** Pass `live` as null for a cover with its drawing lifted off. */
export function drawCover(u, live = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = 512; canvas.height = 704;
  const g = canvas.getContext("2d");
  const [paper, ink] = tones[u.id];
  g.fillStyle = paper; g.fillRect(0, 0, 512, 704);
  g.fillStyle = ink; g.fillRect(0, 0, 13, 704);
  g.font = "500 19px Archivo"; g.fillText("Shrey Parikh", 39, 49);
  g.fillRect(39, 66, 435, 1.5);
  g.font = "590 54px Archivo";
  let line = "", y = 147;
  for (const word of u.project.split(" ")) {
    const next = line ? line + " " + word : word;
    if (line && g.measureText(next).width > 428) { g.fillText(line, 38, y); y += 57; line = word; } else line = next;
  }
  g.fillText(line, 38, y, 430);
  paintArt(canvas, u, live);
  g.fillStyle = ink; g.fillRect(39, 628, 435, 1.5); g.font = "500 24px Archivo"; g.fillText(u.name, 39, 667);
  const crease = g.createLinearGradient(13, 0, 31, 0);
  crease.addColorStop(0, "#0003"); crease.addColorStop(1, "#0000"); g.fillStyle = crease; g.fillRect(13, 0, 18, 704);
  return canvas;
}
