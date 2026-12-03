export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Maps p from [start, end] onto [0, 1], clamped. */
export const phase = (p: number, start: number, end: number) => clamp01((p - start) / (end - start));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
