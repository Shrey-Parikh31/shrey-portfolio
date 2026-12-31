import { useEffect, useRef } from "react";

const N = 96, TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;

/** The resting shape: a ring of web, eight corners with the threads between them sagging in. */
function webPoint(k, radius, turn) {
  const a = k / N * TAU + turn, sag = Math.sin((k * 8 / N % 1) * Math.PI);
  const r = radius * (1 - .2 * sag);
  return [Math.cos(a) * r, Math.sin(a) * r];
}

/** The same step around a rounded box, starting from its right side like the web does. */
function boxPoint(k, { x, y, w, h, r }) {
  const arc = r * Math.PI / 2, sides = [h / 2 - r, arc, w - 2 * r, arc, h - 2 * r, arc, w - 2 * r, arc, h / 2 - r];
  let s = k / N * (2 * (w + h) - 8 * r + 4 * arc), i = 0;
  while (i < 8 && s > sides[i]) s -= sides[i++];
  const R = x + w, B = y + h, a = r ? s / r : 0, sin = Math.sin(a) * r, cos = Math.cos(a) * r;
  return [
    [R, y + h / 2 + s], [R - r + cos, B - r + sin], [R - r - s, B], [x + r - sin, B - r + cos],
    [x, B - r - s], [x + r - cos, y + r - sin], [x + r + s, y], [R - r + sin, y + r - cos], [R, y + r + s],
  ][i];
}

/** A small web that follows the pointer, and wraps itself around whatever can be pressed. On a phone it spins up around the finger. */
export default function TrackerCursor() {
  const cursor = useRef(null), label = useRef(null);
  useEffect(() => {
    const el = cursor.current, tag = label.current, doc = document.documentElement;
    const dot = el.querySelector("i"), [ring, spokes] = el.querySelectorAll("path");
    const enabled = matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
    const motion = matchMedia("(prefers-reduced-motion:no-preference)");
    const p = { finger: false, startX: 0, startY: 0, x: 0, y: 0, cx: 0, cy: 0, size: 15, turn: 0, hold: 0, box: null, target: null, down: false, last: 0 };
    let frame = 0, checking = 0, lifting = 0;

    function hide() { clearTimeout(lifting); p.finger = false; el.removeAttribute("data-finger"); el.hidden = true; tag.removeAttribute("data-show"); doc.removeAttribute("data-tracker"); cancelAnimationFrame(frame); frame = 0; p.target = p.box = null; p.hold = 0; }
    /** The line of a wrapped link that is under the pointer, or the whole button. */
    function measure() {
      const rects = [...p.target.getClientRects()];
      const b = rects.find((r) => p.x >= r.left - 2 && p.x <= r.right + 2 && p.y >= r.top - 2 && p.y <= r.bottom + 2) ?? rects[0];
      if (!b) return null;
      const pad = b.width < 52 ? 3 : 6, w = b.width + pad * 2, h = b.height + pad * 2;
      const r = Math.min(w / 2, h / 2, (parseFloat(getComputedStyle(p.target).borderTopLeftRadius) || 4) + pad);
      // It leans a little toward the pointer, so it feels held rather than drawn on.
      const lean = (d, size) => Math.max(-4, Math.min(4, d / size * 8));
      return { x: b.left - pad + lean(p.x - b.left - b.width / 2, w), y: b.top - pad + lean(p.y - b.top - b.height / 2, h), w, h, r };
    }
    function draw(now) {
      const dt = Math.min(50, now - (p.last || now - 16)); p.last = now;
      const ease = (rate) => 1 - Math.exp(-dt * rate);
      const before = p.cx;
      p.cx = mix(p.cx, p.x, ease(.026)); p.cy = mix(p.cy, p.y, ease(.026));
      if (p.target && !p.target.isConnected) p.target = null;
      const want = p.target && measure();
      if (want) p.box = p.box && p.hold > .1 ? Object.fromEntries(Object.keys(want).map((k) => [k, mix(p.box[k], want[k], ease(.03))])) : want;
      p.hold = mix(p.hold, want ? 1 : 0, ease(.018)); if (Math.abs(p.hold - (want ? 1 : 0)) < .004) p.hold = want ? 1 : 0;
      const mode = el.dataset.mode, size = p.finger ? (el.dataset.finger === "lift" ? 62 : 44) : (mode === "big" ? 34 : 15) * (p.down ? .72 : 1);
      p.size = mix(p.size, size, ease(.02));
      p.turn += (p.cx - before) * .008;

      let d = "";
      const press = p.down ? 2.5 : 0, box = p.box && { ...p.box, x: p.box.x + press, y: p.box.y + press, w: p.box.w - press * 2, h: p.box.h - press * 2, r: Math.max(0, Math.min(p.box.r, (p.box.h - press * 2) / 2)) };
      for (let k = 0; k < N; k++) {
        let [x, y] = webPoint(k, p.size, p.turn); x += p.cx; y += p.cy;
        if (p.hold && box) { const [bx, by] = boxPoint(k, box); x = mix(x, bx, p.hold); y = mix(y, by, p.hold); }
        d += `${k ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      ring.setAttribute("d", d + "Z");
      d = "";
      for (let k = 0; k < N; k += N / 8) {
        const [x, y] = webPoint(k, p.size, p.turn);
        d += `M${(p.cx + x * .34).toFixed(1)} ${(p.cy + y * .34).toFixed(1)}L${(p.cx + x).toFixed(1)} ${(p.cy + y).toFixed(1)}`;
      }
      spokes.setAttribute("d", d); spokes.style.opacity = mode === "text" ? 0 : 1 - p.hold;
      ring.style.opacity = mode === "text" ? 0 : 1;
      dot.style.translate = `${p.x}px ${p.y}px`; tag.style.translate = `${p.x}px ${p.y}px`;
      const moving = Math.abs(p.x - p.cx) + Math.abs(p.y - p.cy) > .3 || Math.abs(p.size - size) > .1 || (want && Math.abs(want.x - p.box.x) + Math.abs(want.y - p.box.y) + Math.abs(want.w - p.box.w) > .3) || p.hold % 1 !== 0;
      frame = moving ? requestAnimationFrame(draw) : 0;
      if (!frame) p.last = 0;
    }
    const wake = () => { if (!frame && !el.hidden) frame = requestAnimationFrame(draw); };
    function look(hit) {
      if (!(hit instanceof Element) || hit.closest("input:not([type='checkbox']), textarea, dialog")) return hide();
      const room = hit.closest(".book-room[data-over-book='true'] canvas");
      p.target = room ? null : hit.closest("a, button:not(:disabled), summary, label, [role='option']");
      const says = room || hit.closest("[data-flat], .shelf-index a:not(.shelf-code)") ? "Open" : hit.closest("[data-cursor]")?.dataset.cursor ?? "";
      el.dataset.mode = room ? "big" : p.target ? "hold" : hit.closest("p, h1 span, h2, h3, dd, dt, td, figcaption, .file-text") ? "text" : "plain";
      el.dataset.mark = hit.closest(".tracker-screen") ? "lock"
        : hit.closest(".drive canvas,.clot svg,.spheres svg,.seats svg") ? "chart"
        : hit.closest("code,.decoder-bits,.shelf-code,a[href*='github.com']") ? "code"
        : hit.closest("a[target='_blank']") ? "out" : "";
      if (says && tag.textContent !== says) tag.textContent = says;
      tag.toggleAttribute("data-show", Boolean(says));
      if (el.hidden) { p.cx = p.x; p.cy = p.y; }
      if (p.finger) tag.removeAttribute("data-show");
      el.hidden = false; doc.dataset.tracker = "on"; wake();
    }
    function touch(e) {
      const at = e.touches[0];
      if (!at || e.touches.length > 1 || !motion.matches) return hide();
      p.x = at.clientX; p.y = at.clientY;
      if (e.type === "touchstart") {
        hide(); p.finger = true; el.dataset.finger = "down"; p.startX = p.x; p.startY = p.y; p.size = 8;
        return look(e.target);
      }
      // Once the finger slides it is a scroll, not a press, so the web lets go of the button.
      if (Math.hypot(p.x - p.startX, p.y - p.startY) > 10) { p.target = null; el.dataset.mode = "plain"; }
      wake();
    }
    function lift() { if (!p.finger) return; el.dataset.finger = "lift"; wake(); clearTimeout(lifting); lifting = setTimeout(hide, 320); }
    function move(e) {
      if (e.pointerType === "touch") return;
      if (!enabled.matches || e.pointerType !== "mouse") return hide();
      p.x = e.clientX; p.y = e.clientY; look(e.target);
    }
    // Scrolling moves the page under a still pointer.
    const scrolled = () => { if (!checking && !el.hidden && !p.finger) checking = requestAnimationFrame(() => { checking = 0; if (!el.hidden && !p.finger) look(document.elementFromPoint(p.x, p.y)); }); };
    const press = (e) => { p.down = e.type === "pointerdown"; wake(); };
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("touchstart", touch, { passive: true }); document.addEventListener("touchmove", touch, { passive: true });
    document.addEventListener("touchend", lift); document.addEventListener("touchcancel", lift);
    document.addEventListener("pointerdown", press); document.addEventListener("pointerup", press); document.addEventListener("pointercancel", press);
    document.documentElement.addEventListener("pointerleave", hide);
    document.addEventListener("click", scrolled); // A click can put something new under it.
    window.addEventListener("scroll", scrolled, { passive: true }); window.addEventListener("blur", hide);
    enabled.addEventListener("change", hide);
    return () => {
      hide(); cancelAnimationFrame(checking);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("touchstart", touch); document.removeEventListener("touchmove", touch);
      document.removeEventListener("touchend", lift); document.removeEventListener("touchcancel", lift);
      document.removeEventListener("pointerdown", press); document.removeEventListener("pointerup", press); document.removeEventListener("pointercancel", press);
      document.documentElement.removeEventListener("pointerleave", hide);
      document.removeEventListener("click", scrolled); window.removeEventListener("scroll", scrolled); window.removeEventListener("blur", hide);
      enabled.removeEventListener("change", hide);
    };
  }, []);
  return <>
    <div ref={cursor} className="tracker-cursor" aria-hidden="true" hidden><svg><path /><path /></svg><i /></div>
    <span ref={label} className="tracker-tag" aria-hidden="true" />
  </>;
}
