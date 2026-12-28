import { useEffect, useRef, useState } from "react";
import { profile } from "../data/content";
import "./SignalTracker.css";

// Clockwise from the top, sixty degrees apart.
const SIGNALS = [
  { name: "LinkedIn", says: "My work history", href: "/linkedin" },
  { name: "Email", says: profile.email, href: "/email" },
  { name: "About me", says: "School, research and what I do now", href: "/about" },
  { name: "Resume", says: "One page, to read or download", href: "/resume" },
  { name: "My work", says: "All my projects in one list", href: "/work" },
  { name: "GitHub", says: "My public code", href: "/github" },
];
const point = (i, r, of = 6) => { const a = (i / of) * Math.PI * 2 - Math.PI / 2; return [Math.cos(a) * r, Math.sin(a) * r]; };
const RINGS = [34, 66, 98, 130, 162].map((r) => Array.from({ length: 12 }, (_, i) => {
  const [x, y] = point(i, r, 12), [nx, ny] = point(i + 1, r, 12);
  return `M${x} ${y}Q${(x + nx) * .43} ${(y + ny) * .43} ${nx} ${ny}`;
}).join("")).join("");
const ARMS = Array.from({ length: 12 }, (_, i) => `M0 0L${point(i, 176, 12).join(" ")}`).join("");

/** A handheld tracker with six signals on its web. Every signal is an ordinary link to a page of its own. */
export default function SignalTracker() {
  const [on, setOn] = useState(null);
  const screen = useRef(null);
  useEffect(()=>{
    const panel=screen.current;
    const observer=new IntersectionObserver(([entry])=>{
      panel.toggleAttribute("data-scanning",entry.isIntersecting);
    },{threshold:.45});
    observer.observe(panel);
    return ()=>observer.disconnect();
  },[]);
  const needle = useRef(null), turned = useRef(0);
  // Always the short way round, so it never spins past the top.
  const aim = (degrees) => {
    turned.current += ((degrees - turned.current) % 360 + 540) % 360 - 180;
    needle.current.style.rotate = turned.current + "deg";
  };
  const follow = (e) => {
    if (on !== null) return;
    const box = e.currentTarget.getBoundingClientRect();
    aim(Math.atan2(e.clientY - box.top - box.height / 2, e.clientX - box.left - box.width / 2) * 180 / Math.PI + 90);
  };
  /** A finger slid across the screen picks up whichever signal lies that way. */
  const slide = (e) => {
    const at = e.touches[0], box = e.currentTarget.getBoundingClientRect();
    const x = at.clientX - box.left - box.width / 2, y = at.clientY - box.top - box.height / 2;
    if (Math.hypot(x, y) < box.width * .16) return setOn(null);
    lock((Math.round(Math.atan2(y, x) * 3 / Math.PI + 1.5) + 6) % 6);
  };
  const lock = (i) => { setOn(i); aim(i * 60); };
  const signal = SIGNALS[on];
  return <nav className="tracker" aria-label="More about me">
    <div className="tracker-screen" ref={screen} onPointerMove={follow} onTouchMove={slide}>
      <i className="tracker-sweep" aria-hidden="true" />
      <svg viewBox="-200 -200 400 400" aria-hidden="true">
        <path d={ARMS} /><path d={RINGS} />
        {signal && <line key={on} x2={point(on, 128)[0]} y2={point(on, 128)[1]} pathLength="1" />}
      </svg>
      <span className="tracker-needle" ref={needle} aria-hidden="true"><i /></span>
      <ul>{SIGNALS.map((s, i) => {
        const [x, y] = point(i, 64 / 2);
        return <li key={s.name} style={{ left: 50 + x + "%", top: 50 + y + "%" }}>
          <a href={s.href} aria-current={location.pathname === s.href ? "page" : undefined} data-on={i === on || undefined}
            onPointerEnter={() => lock(i)} onPointerLeave={() => setOn(null)} onFocus={() => lock(i)} onBlur={() => setOn(null)}><i aria-hidden="true" />{s.name}</a>
        </li>;
      })}</ul>
    </div>
    <p className="tracker-read" aria-hidden="true"><b>{signal ? signal.name : "6 signals nearby"}</b><span>{signal ? signal.says : "Pick one to follow it"}</span></p>
  </nav>;
}
