import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import "./Webs.css";

const SVG = "http://www.w3.org/2000/svg";
const STAYS = 5000, FADES = 1800, MOST = 12;
const BUSY = "a, button, input, textarea, label, summary, fieldset, dialog, figure, .book-room[data-over-book='true'] canvas, img, svg, .navbar, .cmdk-overlay";

/** Words are not empty space, but the gap beside a short line is. */
function onWords(el, x, y) {
  if (!el.matches("h1, h2, h3, p, li, dt, dd, span, strong, b, td, th, div")) return false;
  const range = document.createRange(); range.selectNodeContents(el);
  return [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && [...range.getClientRects()].some((r) => x > r.left - 6 && x < r.right + 6 && y > r.top - 2 && y < r.bottom + 2);
}

/** Threads out from a point, then rings of them, each sagging toward the middle. No two come out the same. */
function spin() {
  const count = 9 + Math.floor(Math.random() * 3), size = 74 + Math.random() * 46, first = Math.random() * Math.PI;
  const arms = Array.from({ length: count }, (_, i) => ({ a: first + (i + (Math.random() - .5) * .42) / count * Math.PI * 2, r: size * (.74 + Math.random() * .42) }));
  const at = ({ a, r }, k) => [Math.cos(a) * r * k, Math.sin(a) * r * k];
  let d = arms.map((arm) => `M0 0L${at(arm, 1).map((n) => n.toFixed(1)).join(" ")}`).join("");
  for (const k of [.17, .34, .52, .7, .87]) {
    arms.forEach((arm, i) => {
      const next = arms[(i + 1) % count], [x1, y1] = at(arm, k), [x2, y2] = at(next, k);
      d += `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${((x1 + x2) * .39).toFixed(1)} ${((y1 + y2) * .39).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    });
  }
  return d;
}

const drawing = (className, d) => {
  const svg = document.createElementNS(SVG, "svg"), path = document.createElementNS(SVG, "path");
  svg.setAttribute("class", className); svg.setAttribute("aria-hidden", "true");
  path.setAttribute("d", d); svg.append(path);
  return svg;
};

// The count lasts the visit, across pages and reloads. Storage can be blocked, so it only tries.
const saved = () => { try { return +sessionStorage.getItem("webs") || 0; } catch { return 0; } };

/** Click empty space and a web lands there. The cover says so once, then a small count stays in the corner. */
export default function Webs({ settled }) {
  const [thrown, setThrown] = useState(saved);
  useEffect(() => { try { sessionStorage.setItem("webs", thrown); } catch { /* the count just won't carry over */ } }, [thrown]);
  useEffect(() => {
    const live = [], timers = new Set(), bends = new Set();
    const later = (f, ms) => { const id = setTimeout(() => { timers.delete(id); f(); }, ms); timers.add(id); };
    function land(section, x, y) {
      const box = section.getBoundingClientRect(), web = drawing("web", spin());
      web.style.left = x - box.left + "px"; web.style.top = y - box.top + "px";
      const near = live.findLast(node => node.parentElement === section && !node.hasAttribute("data-gone"));
      if(near) {
        const dx=parseFloat(near.style.left)-parseFloat(web.style.left);
        const dy=parseFloat(near.style.top)-parseFloat(web.style.top);
        const distance=Math.hypot(dx,dy);
        if(distance>65 && distance<380){
          // Two webs close together share a strand for a moment. It bends toward the pointer, the way a real one gives.
          const join=document.createElementNS(SVG,"path");
          const hang=(bx=0,by=0)=>join.setAttribute("d",`M0 0Q${dx/2+bx} ${dy/2+distance*.105+by} ${dx} ${dy}`);
          const bend=(e)=>{
            const at=web.getBoundingClientRect(), mx=e.clientX-at.left-dx/2, my=e.clientY-at.top-dy/2, give=Math.min(1,90/(Math.hypot(mx,my)+30))*.6;
            hang(mx*give,my*give);
          };
          hang(); join.classList.add("web-join"); web.append(join);
          window.addEventListener("pointermove",bend,{passive:true});
          later(()=>{join.remove();window.removeEventListener("pointermove",bend);},2600);
          bends.add(bend);
        }
      }
      section.append(web); live.push(web);
      if (live.length > MOST) live.shift().remove();
      later(() => { web.dataset.gone = ""; later(() => { web.remove(); live.splice(live.indexOf(web) >>> 0, 1); }, FADES); }, STAYS);
    }
    function shoot(e) {
      if (e.button !== 0 || e.defaultPrevented || !(e.target instanceof Element)) return;
      const section = e.target.closest("[data-ground]"), { clientX: x, clientY: y } = e;
      if (!section || e.target.closest(BUSY) || !getSelection().isCollapsed || onWords(e.target, x, y)) return;
      setThrown((n) => n + 1);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return land(section, x, y);
      const from = x + (innerWidth / 2 - x) * .45, line = drawing("web-line", `M${from} ${innerHeight + 10}Q${(from + x) / 2} ${(innerHeight + y) / 2 + 26} ${x} ${y}`);
      document.body.append(line);
      line.firstChild.setAttribute("pathLength", "1");
      line.style.color = getComputedStyle(section).color;
      later(() => land(section, x, y), 130); later(() => line.remove(), 620);
    }
    document.addEventListener("click", shoot);
    return () => { document.removeEventListener("click", shoot); timers.forEach(clearTimeout); bends.forEach((bend) => window.removeEventListener("pointermove", bend)); live.forEach((web) => web.remove()); };
  }, []);
  if (settled === false) return null; // the cover hides everything during the entrance; pages pass nothing
  // Outside the page's sections, so no section can cover it while scrolling.
  if (thrown) return createPortal(<p className="web-count">{thrown} {thrown === 1 ? "web" : "webs"} thrown</p>, document.body);
  return settled && <p className="web-hint"><svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0-11V11M-9.5-5.5 9.5 5.5M-9.5 5.5 9.5-5.5M0-8Q3-5 7-4 6 0 7 4 3 5 0 8-3 5-7 4-6 0-7-4-3-5 0-8" /></svg>
      {matchMedia("(hover: none)").matches ? "Tap" : "Click"} any empty space to throw a web</p>;
}
