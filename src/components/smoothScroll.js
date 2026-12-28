import Lenis from "lenis";

// Wheel input gets a little weight. Touch, keyboard and reduced motion keep the browser's own scrolling.
let lenis = null;
export function startSmoothScroll() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  lenis = new Lenis({ lerp: .095, autoRaf: true });
  return () => { lenis?.destroy(); lenis = null; };
}
export const holdScroll = (held) => (held ? lenis?.stop() : lenis?.start());
/** A direct jump must also cancel any glide still in progress. */
export const settleScroll = () => lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
