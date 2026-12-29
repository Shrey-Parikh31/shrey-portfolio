import { useLayoutEffect, useRef, useState } from "react";
import { kinds, places, sources, usedIn } from "../data/skills.mjs";
import { followSection } from "../components/enterProject";
import "./Skills.css";

const total = kinds.reduce((n, [, skills]) => n + skills.length, 0);
const away = (to) => (to.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {});

/** Skills on one side, the places they were used on the other. Picking either strings a strand of web to its matches. */
export default function Skills() {
  // A click holds a pick, so it survives scrolling down to its matches. Hover and focus only preview while nothing is held.
  const [held, setHeld] = useState(null), [peek, setPeek] = useState(null); // ["skill" | "place", name]
  const pick = held ?? peek;
  const [strands, setStrands] = useState([]);
  const box = useRef(null);
  const [kind, name] = pick ?? [];
  const matches = kind === "skill" ? usedIn(name).map((p) => p.name) : kind === "place" ? places.find((p) => p.name === name).uses : [];

  useLayoutEffect(() => {
    function draw() {
      // Stacked on a phone, the two lists are too far apart for a strand to read. The sentence above says it instead.
      if (!pick || matchMedia("(max-width: 900px)").matches) return setStrands([]);
      const root = box.current.getBoundingClientRect();
      // Strands stay in the gap between the lists: they leave from the skills column's edge, level with the word.
      const gap = box.current.querySelector(".skills-words").getBoundingClientRect().right + 10 - root.left;
      const mid = (el) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2 - root.top; };
      const chosen = box.current.querySelector("[data-picked]");
      setStrands([...box.current.querySelectorAll("[data-match]")].map((el) => {
        const [skill, place] = pick[0] === "skill" ? [chosen, el] : [el, chosen];
        const x1 = gap, y1 = mid(skill), x2 = place.getBoundingClientRect().left - 8 - root.left, y2 = mid(place);
        const sag = Math.min(64, Math.abs(x2 - x1) * .12);
        return `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${((x1 + x2) / 2).toFixed(1)} ${((y1 + y2) / 2 + sag).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      }));
    }
    draw();
    addEventListener("resize", draw);
    return () => removeEventListener("resize", draw);
  }, [pick]);

  const isHeld = (k, n) => held?.[0] === k && held?.[1] === n;
  const choose = (k, n) => ({
    "aria-pressed": isHeld(k, n),
    "data-picked": (kind === k && name === n) || undefined,
    "data-match": (kind && kind !== k && matches.includes(n)) || undefined,
    onClick: () => { setPeek(null); setHeld(isHeld(k, n) ? null : [k, n]); },
    onFocus: () => { if (!held) setPeek([k, n]); },
    onPointerEnter: (e) => { if (e.pointerType === "mouse" && !held) setPeek([k, n]); },
    // A preview lets go when the pointer or focus leaves; a held pick stays.
    onPointerLeave: () => setPeek((p) => (p?.[0] === k && p[1] === n ? null : p)),
    onBlur: () => setPeek((p) => (p?.[0] === k && p[1] === n ? null : p)),
  });
  const read = !pick ? `${total} skills from ${places.length} places. Pick a skill to see where I used it, or a place to see what it took.`
    : (kind === "skill" ? `${name}, used in ${matches.join(", ")}.` : `${name}: ${matches.join(", ")}.`) + (held ? " Pick it again to let go." : "");

  return <div className="skills" ref={box}>
    <p className="skills-read" aria-live="polite">{read}</p>
    <svg className="skills-strands" aria-hidden="true">{strands.map((d, i) => <path key={i + d} d={d} pathLength="1" />)}</svg>
    <div className="skills-grid">
      <div className="skills-words">
        {kinds.map(([group, skills]) => <section key={group}>
          <h2>{group}</h2>
          <ul>{skills.map((s) => <li key={s}><button {...choose("skill", s)}>{s}</button></li>)}</ul>
        </section>)}
      </div>
      <div className="skills-places">
        {sources.map(([group, items]) => <section key={group}>
          <h2>{group}</h2>
          <ul>{items.map((p) => <li key={p.name}>
            <button {...choose("place", p.name)}>{p.name}</button>
            {p.to && <a href={p.to} {...away(p.to)} onClick={p.to.startsWith("/#") ? followSection : undefined}>See it<span className="sr-only">: {p.name}</span></a>}
          </li>)}</ul>
        </section>)}
      </div>
    </div>
  </div>;
}
