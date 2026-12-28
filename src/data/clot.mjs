// A made-up thromboelastography tracing, and the four measurements read back off its picture.
export const MINUTES = 75, MM = 84;

/** Width of the tracing in mm at minute t: flat until the clot starts, up to full strength, then slowly breaking down. */
export function width(t, { start, strength, loss }) {
  const peak = start + 24;
  if (t <= start) return 0;
  if (t <= peak) return strength * (1 - ((peak - t) / 24) ** 3);
  return strength * (1 - loss / 100 * (t - peak) / 30);
}

/** Scan a picture column by column: the gap between the first and last dark pixel is the tracing's width. */
export function readPicture({ data, width: w, height: h }) {
  const out = [];
  for (let x = 0; x < w; x++) {
    let top = -1, bottom = -1;
    for (let y = 0; y < h; y++) if (data[(y * w + x) * 4] < 90) { if (top < 0) top = y; bottom = y; }
    out.push({ t: x / w * MINUTES, mm: top < 0 ? 0 : (bottom - top) / h * MM, top, bottom });
  }
  return out;
}

/** R: minutes to the first 2 mm. K: minutes from there to 20 mm. MA: the widest point. LY30: percent lost 30 minutes later. */
export function measure(points) {
  const first = (mm) => points.find((p) => p.mm >= mm)?.t ?? NaN;
  const ma = Math.max(...points.map((p) => p.mm));
  // A pixel is thicker than the change near the top, so the widest point is a run of them. It ends where the curve starts to fall, if it falls at all.
  const widest = points.findLast((p) => p.mm >= ma).t, peak = widest + 30 < MINUTES ? widest : first(ma), later = points.find((p) => p.t >= peak + 30);
  return { r: first(2), k: first(20) - first(2), ma, ly30: later ? Math.max(0, (ma - later.mm) / ma * 100) : NaN, peak };
}
