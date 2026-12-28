import { useEffect, useLayoutEffect, useRef } from "react";
import { stage } from "./stage";
import { holdScroll } from "./smoothScroll";
import "./Entrance.css";

const clamp = (t) => Math.min(1, Math.max(0, t));
const glide = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const NAME = ["Shrey", "Parikh"];
const TITLE = 1480, SWING = [40, 1440], TOW = [660, 1530], END = 1670;
const still = () => matchMedia("(prefers-reduced-motion: reduce)");

/** Where the ink of each letter starts, so its thread ends on the letter and not in the air above it. */
function hang(el) {
  const g = document.createElement("canvas").getContext("2d"), style = getComputedStyle(el), box = el.getBoundingClientRect();
  g.font = `${style.fontWeight} ${style.fontSize} Archivo`;
  const m = g.measureText(el.textContent), base = (box.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent;
  return { el, x: box.left + box.width / 2, top: box.top, ink: base - m.actualBoundingBoxAscent };
}

/** His name hangs from threads, each letter its own small pendulum, until the figure swings through and knocks them loose. */
export default function Entrance({ leaving, onEnter, onFinish, shell }) {
  const dialog = useRef(null), swing = useRef(null), tow = useRef(null), threads = useRef(null), cut = useRef(false);
  useLayoutEffect(() => { cut.current = leaving; }, [leaving]);

  useLayoutEffect(() => {
    const el = dialog.current, page = shell.current;
    el.showModal();
    holdScroll(true);
    document.documentElement.classList.add("entering");
    stage.phase = "waiting"; stage.t = 0;
    page.style.setProperty("--px", "-112vw");
    return () => {
      el.close();
      holdScroll(false);
      document.documentElement.classList.remove("entering");
      page.style.removeProperty("--px"); page.style.removeProperty("--py");
      stage.phase = "perched"; stage.t = 1;
    };
  }, [shell]);

  useLayoutEffect(() => {
    let frame = 0, last = 0, letters = [], alive = true;
    const pointer = { x: -999, y: 0, push: 0 };
    const nudge = (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.push = Math.max(-40, Math.min(40, e.movementX)); };
    function start() {
      if (!alive) return;
      letters = [...dialog.current.querySelectorAll("[data-letter]")].map((el, i) => ({
        ...hang(el), tension: 21 + i % 4 * 1.7, wait: .04 + (i * 5 % 11) * .041, drop: -1, speed: 0, angle: (Math.random() - .5) * .16, spin: 0, loose: false, dx: 0, dy: 0, vx: 0, vy: 0, line: 1,
      }));
      frame = requestAnimationFrame(draw);
    }
    function draw(now) {
      const dt = Math.min(.055, (now - (last || now)) / 1000); last = now;
      let d = "";
      for (const [index, l] of letters.entries()) {
        const length = l.top + l.ink + 30;
        if ((l.wait -= dt) > 0) continue;
        if (!l.loose) {
          l.speed += (-l.drop * 150 - l.speed * 15) * dt; l.drop += l.speed * dt;
          if (Math.abs(pointer.x - l.x) < 70 && pointer.y < l.top + 220) l.spin += pointer.push * .0032;
          const neighbor = (letters[index - 1]?.angle ?? 0) + (letters[index + 1]?.angle ?? 0);
          l.spin += (4 * (neighbor - 2 * l.angle) - Math.sin(l.angle) * l.tension - l.spin * 1.65) * dt; l.angle += l.spin * dt;
          const reach = length * (1 + l.drop);
          l.dx = Math.sin(l.angle) * reach; l.dy = Math.cos(l.angle) * reach - length;
          // He knocks each one as he reaches it. If he never loaded, they let go left to right.
          const hit = cut.current && (stage.phase === "swing" ? stage.t > .04 && stage.grip[0] > l.x - 30 : stage.phase === "waiting" && (l.held = (l.held ?? l.x / innerWidth * .35) - dt) < 0);
          if (hit) { l.loose = true; l.vx = stage.phase === "swing" ? 420 + Math.random() * 520 : 0; l.vy = stage.phase === "swing" ? -260 - Math.random() * 420 : 0; l.spin = 2 + Math.random() * 6; l.hx = l.x + l.dx; l.hy = length + l.dy - 30; }
        } else {
          l.vy += 4400 * dt; l.dx += l.vx * dt; l.dy += l.vy * dt; l.angle -= l.spin * dt; l.line = Math.max(0, l.line - dt * 5);
        }
        l.el.style.transform = `translate(${l.dx}px, ${l.dy}px) rotate(${-l.angle}rad)`;
        l.el.style.opacity = 1;
        const x = l.loose ? l.hx : l.x + l.dx, y = l.loose ? l.hy : length + l.dy - 30;
        if (l.line > 0 && y > -20) d += `M${l.x.toFixed(1)} -30L${(l.x + (x - l.x) * l.line).toFixed(1)} ${(-30 + (y + 30) * l.line).toFixed(1)}`;
      }
      pointer.push *= .8;
      threads.current?.setAttribute("d", d);
      frame = requestAnimationFrame(draw);
    }
    document.fonts.load("560 80px Archivo").then(start, start);
    window.addEventListener("pointermove", nudge, { passive: true });
    return () => { alive = false; cancelAnimationFrame(frame); window.removeEventListener("pointermove", nudge); };
  }, []);

  // Leave when the figure is loaded. A slow connection gets a short grace period, then the page arrives without him.
  useEffect(() => {
    if (leaving) return;
    const motion = still();
    if (motion.matches) { onFinish(); return; }
    motion.addEventListener("change",onFinish);
    const began = performance.now();
    const timer = setInterval(() => {
      const waited = performance.now() - began;
      if (waited > TITLE && (!stage.expected || stage.ready || waited > TITLE + 1250)) { clearInterval(timer); onEnter(); }
    }, 60);
    return () => { clearInterval(timer); motion.removeEventListener("change",onFinish); };
  }, [leaving, onEnter,onFinish]);

  useLayoutEffect(() => {
    if (!leaving) return;
    const motion = still();
    if (motion.matches) { onFinish(); return; }
    const page = shell.current, began = performance.now();
    const w = innerWidth, h = innerHeight, withFigure = stage.ready;
    let frame = 0;
    if (withFigure) stage.phase = "swing";
    function draw(now) {
      const ms = now - began;
      stage.t = clamp((ms - SWING[0]) / (SWING[1] - SWING[0]));
      const pulled = glide(clamp((ms - TOW[0]) / (TOW[1] - TOW[0])));
      const px = -(1 - pulled) * w * 1.12, py = (1 - pulled) * h * .05;
      page.style.setProperty("--px", px + "px"); page.style.setProperty("--py", py + "px");
      if (withFigure) {
        const [gx, gy] = stage.grip, [cx, cy] = stage.cast;
        const gone = clamp((stage.t - .8) / .14);
        swing.current.setAttribute("d", `M${w * .56} -30L${gx} ${gy}`);
        swing.current.style.opacity = stage.t > .02 ? 1 - gone : 0;
        // Thrown back to the page's leading edge, slack until it takes the weight.
        const reach = clamp((ms - TOW[0] + 330) / 170), ex = px + w - 6, ey = py + h * .34;
        const x = cx + (ex - cx) * reach, y = cy + (ey - cy) * reach;
        tow.current.setAttribute("d", `M${cx} ${cy}Q${(cx + x) / 2} ${(cy + y) / 2 + 38 * (1 - glide(clamp((ms - 490) / 165))) * reach} ${x} ${y}`);
        // Once the page slides past him the line has done its work.
        tow.current.style.opacity = reach * (1 - gone) * clamp((cx + w * .06 - ex) / (w * .06));
      }
      if (ms >= SWING[1] && stage.phase === "swing") stage.phase = "perched";
      if (ms < END) frame = requestAnimationFrame(draw); else onFinish();
    }
    draw(began);
    window.addEventListener("resize", onFinish);
    motion.addEventListener("change", onFinish);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", onFinish); motion.removeEventListener("change", onFinish); };
  }, [leaving, onFinish, shell]);

  return <dialog className="entrance" data-leaving={leaving || undefined} ref={dialog} aria-labelledby="entrance-name"
    onClick={onEnter} onCancel={(e) => { e.preventDefault(); onFinish(); }} onWheel={(e) => { if (e.deltaY > 0) onEnter(); }} onTouchMove={onEnter}>
    <div className="entrance-title">
      <h2 id="entrance-name"><span className="sr-only">{NAME.join(" ")}</span>
        {NAME.map((word) => <span key={word} aria-hidden="true">{[...word].map((letter, i) => <span key={i} data-letter="">{letter}</span>)}</span>)}</h2>
      <button>Enter portfolio</button>
    </div>
    <svg aria-hidden="true"><path ref={threads} className="threads" /><path ref={swing} /><path ref={tow} /></svg>
  </dialog>;
}
