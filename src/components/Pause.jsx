import { useEffect, useState } from "react";
import { isPaused, onCalm, setPaused } from "./motion";

/** Stops everything that moves on its own: the figure, the shelf, captions that type and demos that rise. */
export default function Pause() {
  const [paused, set] = useState(isPaused);
  useEffect(() => onCalm(() => set(isPaused())), []);
  return <button className="plain pause-motion" aria-pressed={paused} onClick={() => setPaused(!paused)}>
    {paused ? "Play motion" : "Pause motion"}
  </button>;
}
