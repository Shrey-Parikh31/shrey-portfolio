// Two ways to ask for stillness: the system setting, or the pause button on this site. Either one is enough.
const system = matchMedia("(prefers-reduced-motion: reduce)");
let paused = false;
try { paused = localStorage.getItem("still") === "1"; } catch { /* storage blocked: the pause lasts this page only */ }
document.documentElement.toggleAttribute("data-still", paused);

export const calm = () => system.matches || paused;
export const isPaused = () => paused;

export function setPaused(value) {
  paused = value;
  try { localStorage.setItem("still", value ? "1" : "0"); } catch { /* as above */ }
  document.documentElement.toggleAttribute("data-still", value);
  window.dispatchEvent(new Event("portfolio:motion"));
}

/** Calls back whenever either setting changes. Returns the cleanup. */
export function onCalm(callback) {
  system.addEventListener("change", callback);
  window.addEventListener("portfolio:motion", callback);
  return () => { system.removeEventListener("change", callback); window.removeEventListener("portfolio:motion", callback); };
}
