// Copied from https://github.com/Shrey-Parikh31/drivescore (detector.mjs). Keep the two in step.
// Harsh-braking / hard-acceleration detection from a raw accelerometer stream.
// Pure and stateful-by-closure so it can be tested without a phone.

export const CONFIG = {
  alpha: 0.9,          // gravity estimator smoothing (higher = slower to adapt)
  threshold: 0.30,     // g of linear acceleration that counts as a harsh event
  debounceMs: 1500,    // one event per manoeuvre, not one per sample
  forwardAxis: 'y',    // ponytail: assumes phone mounted portrait, top toward windshield.
  forwardSign: 1,      // Flip to -1 if brake/accel come out swapped on your first drive.
};

// The phone reports gravity + motion mixed together, so a parked phone still
// reads 1g. Track gravity as a slow moving average and subtract it; what's left
// is what the car actually did.
export function makeDetector(cfg = CONFIG) {
  let gravity = null;
  let lastEvent = -Infinity;

  return function push(sample, t) {
    if (!gravity) { gravity = { ...sample }; return null; }
    for (const k of ['x', 'y', 'z']) {
      gravity[k] = cfg.alpha * gravity[k] + (1 - cfg.alpha) * sample[k];
    }
    const lin = {
      x: sample.x - gravity.x,
      y: sample.y - gravity.y,
      z: sample.z - gravity.z,
    };
    const g = Math.hypot(lin.x, lin.y, lin.z);
    if (g < cfg.threshold) return null;
    if (t - lastEvent < cfg.debounceMs) return null;   // road noise / same manoeuvre
    lastEvent = t;
    const forward = lin[cfg.forwardAxis] * cfg.forwardSign;
    return { type: forward < 0 ? 'harsh_brake' : 'harsh_accel', g: +g.toFixed(2), at: t };
  };
}

// 100 down to 0, losing 10 points per harsh event per minute driven.
export function score(events, minutes) {
  return Math.max(0, Math.round(100 - (events.length / Math.max(minutes, 1)) * 10));
}
