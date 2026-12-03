export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Maps p from [start, end] onto [0, 1], clamped. */
export const phase = (p: number, start: number, end: number) => clamp01((p - start) / (end - start));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * A CSS-style cubic-bezier(x1, y1, x2, y2) as a function of t, so scroll-driven
 * motion can share the stylesheet's curves. Newton steps, then bisection.
 */
export function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sy = (u: number) => ((ay * u + by) * u + cy) * u;
  const dx = (u: number) => (3 * ax * u + 2 * bx) * u + cx;
  const solve = (x: number) => {
    let u = x;
    for (let i = 0; i < 6; i++) {
      const err = sx(u) - x;
      if (Math.abs(err) < 1e-5) return u;
      const d = dx(u);
      if (Math.abs(d) < 1e-6) break;
      u -= err / d;
    }
    let lo = 0, hi = 1;
    u = x;
    for (let i = 0; i < 20; i++) {
      const v = sx(u);
      if (Math.abs(v - x) < 1e-5) break;
      if (v < x) lo = u; else hi = u;
      u = (lo + hi) / 2;
    }
    return u;
  };
  return (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : sy(solve(t)));
}

/** Soft take-off, long glide in: the site's reveal curve for scrubbed type. */
export const revealEase = bezier(0.3, 0, 0.08, 1);
