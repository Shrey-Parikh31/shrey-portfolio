import { settleScroll } from "./smoothScroll";

export default function enterProject(id) {
  const section = document.getElementById(id);
  if (!section) return;
  if (location.hash !== "#" + id) { history.pushState(null, "", "#" + id); history.scrollRestoration = "auto"; }
  window.dispatchEvent(new Event("portfolio:navigate"));
  // The cover is sticky, so once the shelf is over it the browser thinks it is already in view.
  if (id === "hero") window.scrollTo({ top: 0, behavior: "instant" });
  else section.scrollIntoView({ behavior: "instant", block: "start" });
  settleScroll();
  const title = section.querySelector("h1, h2");
  if (title) {
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }
}

export function followSection(event) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const id = event.currentTarget.hash.slice(1);
  if (!document.getElementById(id)) return;
  event.preventDefault();
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    enterProject(id);
    return;
  }
  document.startViewTransition(() => enterProject(id));
}
