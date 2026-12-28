import { useEffect } from "react";

/** The page is one surface. Whichever section holds the middle of the screen sets its colour (see index.css). */
export default function useGround(shell) {
  useEffect(() => {
    const root = shell.current, sections = [...root.querySelectorAll("[data-ground]")];
    // Light to dark passes through grey on grey, so those changes happen fast enough that no text is lost in them.
    const lights = new Set(["notes", "road", "clinic", "paper"]);
    let frame = 0, restore = 0;
    function cut() {
      root.dataset.cut = "";
      cancelAnimationFrame(restore);
      restore = requestAnimationFrame(() => { delete root.dataset.cut; });
    }
    function update() {
      frame = 0;
      const line = innerHeight * .52;
      const here = sections.findLast((s) => s.getBoundingClientRect().top <= line) ?? sections[0];
      if (root.dataset.on === here.dataset.ground) return;
      root.toggleAttribute("data-flip", lights.has(root.dataset.on) !== lights.has(here.dataset.ground));
      root.dataset.on = here.dataset.ground;
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    // The first colour is set, not faded into: a link straight to a project arrives in that project's colour.
    cut(); update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    // Jumping straight to a project should arrive in its colour, not fade into it.
    const jump = () => { requestAnimationFrame(() => { cut(); update(); }); };
    window.addEventListener("portfolio:navigate", jump);
    return () => { cancelAnimationFrame(frame); cancelAnimationFrame(restore); window.removeEventListener("scroll", queue); window.removeEventListener("resize", queue); window.removeEventListener("portfolio:navigate", jump); };
  }, [shell]);
}
