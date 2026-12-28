import { CONFIG } from "./detector.mjs";

/** A browser's reading in metres per second squared, as the g the app works in. */
export const toG = ({ x, y, z }, side = 1) => ({ x: x / 9.81 * side, y: y / 9.81 * side, z: z / 9.81 * side });

/** What the detector measures against its limit, for drawing: the pull without gravity, signed by the way the phone faces. */
export function linear({ alpha, forwardAxis, forwardSign } = CONFIG) {
  let gravity = null;
  return (sample) => {
    if (!gravity) { gravity = { ...sample }; return 0; }
    for (const k of ["x", "y", "z"]) gravity[k] = alpha * gravity[k] + (1 - alpha) * sample[k];
    const size = Math.hypot(sample.x - gravity.x, sample.y - gravity.y, sample.z - gravity.z);
    return (sample[forwardAxis] - gravity[forwardAxis]) * forwardSign < 0 ? -size : size;
  };
}
