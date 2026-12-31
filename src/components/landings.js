import { SEATS, seat, STEPS } from "./bookCovers";
import { COLS, ROWS } from "./Rush";

// Where each piece of a cover's drawing belongs in that project's demo, in screen pixels.
const gone = (at) => ({ ...at, a: 0 });
const rect = (el) => { const { x, y, width: w, height: h } = el.getBoundingClientRect(); return { x, y, w, h }; };
const ink = (el, name = "color") => getComputedStyle(el)[name];

/** Evenly spaced points along a drawn polyline, whatever its own spacing is. */
function trace(line, svg) {
  const { width: across, height: down } = svg.viewBox.baseVal, box = rect(svg), pts = [...line.points];
  const points = Array.from({ length: STEPS }, (_, i) => {
    const x = i / (STEPS - 1) * pts.at(-1).x, next = pts.findIndex((p) => p.x >= x), b = pts[next < 0 ? pts.length - 1 : next], a = pts[Math.max(0, next - 1)] ?? b;
    const y = next > 0 && b.x > a.x ? a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x) : b.y;
    // Before the first point the line lies flat at the middle: a clot that has not started.
    return [box.x + x / across * box.w, box.y + (x < pts[0].x - 1 ? down / 2 : y) / down * box.h];
  });
  return { pts: points, c: ink(line, "stroke"), a: 1, line: 2 };
}

const PLACES = {
  "redacted-city"(el, list) {
    const bars = [...el.children].map((bar) => ({ ...rect(bar), c: ink(bar, "backgroundColor"), a: 1 }));
    // Six printed lines fall in behind the three that withhold the answer.
    return list.map((piece, i) => (piece.text ? gone({ x: bars[0].x, y: bars[0].y }) : bars[(i - 2) >> 1]));
  },
  "margin-notes"(el) {
    // The twelve subjects, measured off the 1680 by 1140 screenshot.
    const box = rect(el), k = box.w / 1680, left = [49, 370, 693, 1014, 1336], top = [315, 553, 792], c = "#14233f";
    const at = (x, y, w, h) => ({ x: box.x + x * k, y: box.y + y * k, w: w * k, h: h * k, c, a: 1 });
    return Array.from({ length: 12 }, (_, i) => {
      const x = left[i % 5], y = top[Math.floor(i / 5)];
      return [at(x, y, 3, 212), at(x, y, 295, 3), at(x + 33, y + 124, 110, 6), at(x + 33, y + 164, 82, 4), at(x, y + 209, 295, 3)];
    }).flat();
  },
  "last-bit"(el) {
    return [...el.querySelectorAll("button")].flatMap((button) => {
      const box = rect(button), tall = box.h * .4;
      return [{ ...box, c: ink(button, "borderTopColor"), a: 1 }, { x: box.x + box.w / 2 - 1.5, y: box.y + (box.h - tall) / 2, w: 3, h: tall, c: ink(button), a: 1 }];
    });
  },
  "top-speed"(el) {
    // One drive becomes the live trace. The other two become the limits it is judged against.
    const box = rect(el), c = ink(el), level = (y, a) => ({ pts: Array.from({ length: STEPS }, (_, i) => [box.x + i / (STEPS - 1) * box.w, box.y + box.h * y]), c, a, line: a < 1 ? 1 : 2 });
    return [level(.5 - .126, .4), level(.5, 1), level(.5 + .126, .4)];
  },
  plugins(el, list) {
    const words = rect(el.querySelector("legend")), meter = rect(el.closest(".desk").querySelector(".desk-meter b")), c = ink(el);
    const rows = [...el.querySelectorAll("label")].map((label) => [rect(label.children[0]), rect(label.children[1])]);
    const under = { x: meter.x, y: meter.y + meter.h, w: meter.w, h: 2, c: ink(el.closest(".desk").querySelector(".desk-meter b")) };
    return list.map((_, i) => {
      if (i < 2) return gone(under);
      const row = Math.floor((i - 2) / 3) - 1, part = (i - 2) % 3;
      if (row < 0) return part === 2 ? { x: words.x, y: words.y + words.h / 2 - 2, w: words.w, h: 4, c, a: 1 } : gone({ ...words, w: 13, h: 13 });
      const [box, text] = rows[Math.min(row, rows.length - 1)];
      return part === 2 ? { x: text.x, y: text.y + text.h / 2 - 2, w: text.w, h: 4, c, a: 1 } : part ? gone(box) : { ...box, c, a: 1 };
    });
  },
  "clot-curve"(el) {
    const [top, bottom] = [...el.querySelectorAll("polyline")].map((line) => trace(line, el)), widest = rect(el.querySelector("[data-widest]"));
    return [gone(top), gone(bottom), top, bottom, { x: widest.x, y: widest.y, w: 2, h: widest.h, c: ink(el.querySelector("[data-widest]"), "stroke"), a: 1 }];
  },
  "rush-hour"(el) {
    // Bar for bar: the cover draws the same recorded run.
    return [...el.querySelectorAll("rect")].map((bar) => ({ ...rect(bar), c: ink(bar, "fill"), a: Number(ink(bar, "opacity")) }));
  },
  stagerush(el) {
    // The cover's six rows of sixteen spread over the demo's ten rows of eighteen, each seat to the one in the same place.
    const seats = [...el.querySelectorAll("[data-seat]")], c = ink(el);
    return [{ ...rect(el.querySelector(".rush-stage")), c, a: 1 }, ...Array.from({ length: SEATS }, (_, i) => {
      const { row, col } = seat(i);
      return { ...rect(seats[Math.round(row * (ROWS - 1) / 5) * COLS + Math.round(col * (COLS - 1) / 15)]), c, a: 1, line: 1 };
    })];
  },
};

/** `places` is null when the visitor has changed the demo into something the drawing has no shape for. */
export function landing(id, list) {
  const el = document.querySelector(`#${id} [data-print]`);
  try {
    const places = PLACES[id](el, list);
    if (places.length === list.length && places.every(Boolean)) return { el, places };
  } catch { /* The demo is showing something else. */ }
  return { el: el ?? document.querySelector(`#${id} .project-proof figure`), places: null };
}
