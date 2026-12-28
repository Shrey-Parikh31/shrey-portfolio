import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import enterProject from "./enterProject";
import { drawCover, pieces, PRINT } from "./bookCovers";
import { landing } from "./landings";

const clamp = (t) => Math.max(0, Math.min(1, t));
const mix = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - t) ** 3;
const glide = (t) => t * t * t * (t * (t * 6 - 15) + 10);

// Milliseconds. The web lands and tugs, the cover fills the screen, the page turns, and the drawing settles into the demo.
const TUG = 170, GROW = 345, FULL = 665, TURN = 710, TURNED = 1195, FLY = 590, FLOWN = 1120, END = 1300;
const BASE = 256; // The cover's own width before it is scaled.

const channels = (css) => { const n = css[0] === "#" ? [1, 3, 5].map((i) => parseInt(css.slice(i, i + 2), 16)) : css.match(/[\d.]+/g).map(Number); return css.startsWith("color(") ? n.slice(0, 3).map((v) => v * 255) : n; };
const blend = (a, b, t) => { const x = channels(a), y = channels(b); return `rgb(${[0, 1, 2].map((i) => Math.round(mix(x[i], y[i], t))).join(" ")})`; };

/**
 * One continuous move between a book and its project. The drawing leaves the cover piece by piece and becomes the demo.
 * Going back to the shelf runs the same move in reverse.
 */
export default function BookOpening({ shot, universe, onDone }) {
  const art = useRef(null), cover = useRef(null), leaf = useRef(null), ink = useRef(null), thread = useRef(null), grip = useRef(null);
  useLayoutEffect(() => {
    const { id } = universe, back = shot.reverse, w = innerWidth, h = innerHeight;
    const project = document.getElementById(id), text = project.querySelector(".project-text");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const ratio = Math.min(2, devicePixelRatio || 1), sheet = ink.current, g = sheet.getContext("2d");
    sheet.width = w * ratio; sheet.height = h * ratio; g.scale(ratio, ratio);
    art.current.getContext("2d").drawImage(drawCover(universe, null), 0, 0);
    project.setAttribute("data-from-book", "");

    const blank = pieces(id);
    // Until the page is there, work out where the demo will be once its section reaches the top.
    let { el, places } = landing(id, blank), dock = back ? 0 : parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) - project.getBoundingClientRect().top;
    const seen = el.getBoundingClientRect(), away = back && (seen.bottom < h * .1 || seen.top > h * .95);
    // With no demo in sight to fly to or from, the drawing stays on the cover and goes with it as the page turns.
    let swapped = false, frame = 0;
    // The section changes underneath while the cover hides it.
    const swap = () => {
      if (swapped) return;
      swapped = true;
      if (back) return shot.reveal();
      enterProject(id);
      ({ el, places } = landing(id, blank)); dock = 0;
    };
    const finish = () => { cancelAnimationFrame(frame); swap(); onDone(); };

    const wide = Math.max(w, h * 512 / 704) * 1.1, tall = wide * 704 / 512;
    // Keep the printed title inside the screen as the book fills it.
    const full = [Math.max(w / 2, wide * .47), tall / 2 + Math.min(0, h * .09 - tall * .1)];
    let box = shot.rect;
    const started = performance.now();

    function pose(ms) {
      if (back ? ms <= TURN - 20 : ms >= FULL) swap();
      if (back && swapped) box = shot.read?.() ?? box;
      // The section takes on its own colours a frame or two after it arrives, so look again while the cover still hides it.
      if (!back && swapped && ms < TURN + 120) ({ el, places } = landing(id, blank));
      const size = Math.min(Math.max(52, box?.width ?? 120), w * .55), middle = box ? [box.left + box.width / 2, box.top + box.height / 2] : [w / 2, h / 2];
      const cast = clamp(ms / TUG), tug = easeOut(clamp((ms - TUG) / (GROW - TUG))), grow = clamp((ms - GROW) / (FULL - GROW)) ** 2, turn = easeOut(clamp((ms - TURN) / (TURNED - TURN)));
      const hand = [middle[0] + w * .07, -20], lean = 5 * tug;
      const held = [mix(middle[0], hand[0], .2 * tug), mix(middle[1], hand[1], .09 * tug)], small = size * (1 - .08 * tug);
      const x = mix(held[0], full[0], grow), y = mix(held[1], full[1], grow);
      cover.current.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${lean * (1 - grow)}deg) scale(${mix(small, wide, grow) / BASE})`;
      // The enlarged cover swings from its spine to show the project.
      leaf.current.style.transform = `perspective(1400px) rotateY(${-98 * turn}deg)`;
      leaf.current.style.setProperty("--shade", String(turn * .55));

      const tip = [mix(hand[0], x, cast), mix(hand[1], y, cast)], line = back ? 0 : 1 - grow;
      thread.current.setAttribute("d", `M${hand[0]} ${hand[1]} Q${(hand[0] + tip[0]) / 2} ${(hand[1] + tip[1]) / 2 + (1 - tug) * 18} ${tip[0]} ${tip[1]}`);
      grip.current.setAttribute("transform", `translate(${tip[0]} ${tip[1]}) rotate(${Math.atan2(tip[1] - hand[1], tip[0] - hand[0]) * 180 / Math.PI}) scale(${clamp((cast - .8) * 5)})`);
      thread.current.style.opacity = grip.current.style.opacity = String(line);

      // The drawing grows with the cover, but only as far as the space below the title, and waits there for the page to turn.
      draw(ms, [mix(held[0], w * .5, grow), mix(held[1], h * .68, grow)], mix(small, Math.min(w * .78, h * .95), grow) / 512, lean * (1 - grow) * Math.PI / 180);
      const settled = easeOut(clamp((ms - 830) / 420));
      text.style.opacity = String(settled); text.style.transform = `translateY(${(1 - settled) * 26}px)`;
      el.style.opacity = String(clamp((ms - FLOWN + 20) / (END - FLOWN)));
    }

    /** Every piece between its place on the cover and its place in the demo. */
    function draw(ms, [cx, cy], k, lean) {
      g.clearRect(0, 0, w, h);
      const wake = back || shot.lit ? 1 : clamp(ms / 300), all = glide(clamp((ms - FLY) / (FLOWN - FLY)));
      // The curve stays drawn. Everything else returns to its resting shape, which is how each demo begins.
      const list = pieces(id, { p: id === "clot-curve" ? wake : wake * (1 - all), t: ms / 1000 });
      const cos = Math.cos(lean) * k, sin = Math.sin(lean) * k, sx = PRINT.w / PRINT.across, sy = PRINT.h / PRINT.down;
      const home = (px, py) => { const lx = PRINT.x + px * sx - 256, ly = PRINT.y + py * sy - 352; return [cx + lx * cos - ly * sin, cy + lx * sin + ly * cos]; };
      const stay = away || !places;
      const fade = stay ? clamp((TURN + 90 - ms) / 120) : 1 - clamp((ms - FLOWN) / (END - FLOWN));
      g.lineJoin = "round";
      list.forEach((piece, i) => {
        const to = stay ? piece : places[i], f = stay ? 0 : glide(clamp((ms - FLY - (piece.pts ? 0 : i / list.length * 110)) / (FLOWN - FLY - 110)));
        const a = fade * mix(piece.a, to.a, f);
        if (a < .01) return;
        g.globalAlpha = a; g.fillStyle = g.strokeStyle = blend(piece.c, to.c ?? piece.c, f); g.lineWidth = mix((piece.line ?? 2) * k * sx, to.line ?? 1, f);
        if (piece.pts) {
          g.beginPath();
          piece.pts.forEach(([px, py], n) => { const [hx, hy] = home(px, py), [tx, ty] = to.pts[n]; g.lineTo(mix(hx, tx, f), mix(hy, ty + dock, f)); });
          g.stroke(); return;
        }
        const pw = piece.w ?? 0, ph = piece.h ?? 0, [hx, hy] = home(piece.x + pw / 2, piece.y + ph / 2);
        const pieceW = mix(pw * k * sx, to.w ?? 0, f), pieceH = mix(ph * k * sy, to.h ?? 0, f);
        g.save(); g.translate(mix(hx, to.x + (to.w ?? 0) / 2, f), mix(hy, to.y + (to.h ?? 0) / 2 + dock, f)); g.rotate(lean * (1 - f));
        if (piece.text) { g.font = `560 ${piece.size * k * sx}px Archivo`; g.fillText(piece.text, 0, 0); }
        else {
          if (piece.line) { g.strokeRect(-pieceW / 2, -pieceH / 2, pieceW, pieceH); g.globalAlpha = to.line ? 0 : a * f; }
          g.fillRect(-pieceW / 2, -pieceH / 2, pieceW, pieceH);
        }
        g.restore();
      });
    }

    function render(now) {
      const elapsed = now - started, ms = back ? END - elapsed * 1.2 : elapsed;
      if (back ? ms <= TUG : ms >= END) return finish();
      pose(ms);
      frame = requestAnimationFrame(render);
    }
    const keydown = (e) => { if (e.key === "Escape") finish(); };
    reduce.addEventListener("change", finish);
    window.addEventListener("keydown", keydown); window.addEventListener("resize", finish);
    if (reduce.matches) finish(); else render(started);
    return () => {
      cancelAnimationFrame(frame);
      // However it ended, nothing stays faded or shifted.
      for (const node of [text, el]) { node.style.removeProperty("opacity"); node.style.removeProperty("transform"); }
      reduce.removeEventListener("change", finish);
      window.removeEventListener("keydown", keydown); window.removeEventListener("resize", finish);
    };
  }, [shot, universe, onDone]);

  return createPortal(<div className="opening-sheet" aria-hidden="true">
    <div ref={leaf} className="opening-leaf"><div ref={cover} className="opening-cover"><canvas width="512" height="704" ref={art} /></div></div>
    <canvas className="opening-ink" ref={ink} />
    <svg className="opening-web">
      <path ref={thread} />
      <g ref={grip} className="book-web-grip"><path d="M-9 0 7-9M-9 0 12-1M-9 0 8 8M-3-3Q0 0-2 3M2-6Q5-3 4-1Q5 2 3 5" /></g>
    </svg>
  </div>, document.body);
}
