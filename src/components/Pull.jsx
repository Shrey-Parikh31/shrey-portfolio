import { useEffect, useRef } from "react";
import "./Pull.css";

/** A single strand drops in and draws the evidence up into place, once. Content is readable before it moves. */
export default function Pull({ children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < innerHeight * .8) return;
    el.dataset.pull = "wait";
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { el.dataset.pull = "go"; seen.disconnect(); }
    }, { rootMargin: "0px 0px -18% 0px" });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return <div className="pull" ref={ref}><i aria-hidden="true" />{children}</div>;
}
