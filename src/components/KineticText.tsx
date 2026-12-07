import type { CSSProperties } from 'react';
import { revealEase } from '../lib/math';

export interface KineticPart {
  text: string;
  style?: CSSProperties;
}


/**
 * Scroll-scrubbed headline, after the kinetic-typography recipes: every unit
 * rises out of its own mask with a skew or tilt that straightens as it lands.
 * By word for sentences, by character for short display lines. The stagger
 * front-loads, so the first units move quickly and the last settle slowly,
 * like a camera decelerating onto a title. Transforms and opacity only; the
 * full string stays in aria-label.
 */
export function KineticText({
  parts,
  progress,
  by = 'word',
  spread = by === 'char' ? 0.62 : 0.5,
  mode = 'trigger',
  slow = false,
  as: Tag = 'span',
  style,
}: {
  parts: KineticPart[];
  /** 0..1, usually a phase of the scene's progress. */
  progress: number;
  by?: 'word' | 'char';
  /** How much of the timeline the stagger occupies (used in scrub mode). */
  spread?: number;
  /** 'trigger' animates smoothly on its own once progress > 0.04; 'scrub' ties each frame to progress. */
  mode?: 'trigger' | 'scrub';
  /** Slower, unhurried trigger reveal for large hero/intro moments. */
  slow?: boolean;
  as?: 'span' | 'div';
  style?: CSSProperties;
}) {
  const tokens = parts.flatMap((part, pi) =>
    part.text
      .split(/(\s+)/)
      .filter(Boolean)
      .map((w, wi) => ({ w, style: part.style, key: `${pi}-${wi}` }))
  );
  // Index of each word's first unit (word or character) in the whole line.
  const sizes = tokens.map((t) => (t.w.trim() ? (by === 'char' ? t.w.length : 1) : 0));
  const words = tokens.map((t, i) => ({ ...t, start: sizes.slice(0, i).reduce((a, b) => a + b, 0) }));
  const n = Math.max(1, sizes.reduce((a, b) => a + b, 0) - 1);
  const shown = progress > 0.04;
  const at = (index: number) => {
    const start = Math.pow(index / n, 0.75) * spread;
    const t = Math.min(1, Math.max(0, (progress - start) / (1 - spread)));
    return { t, e: revealEase(t) };
  };

  return (
    <Tag aria-label={parts.map((p) => p.text).join('')} style={style}>
      {words.map(({ w, style: wordStyle, key, start }) => {
        if (!w.trim()) return <span key={key} aria-hidden="true">{w}</span>;
        const mask: CSSProperties = { display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', padding: '0.08em 0.04em 0.16em', margin: '-0.08em -0.04em -0.16em' };
        if (by === 'word') {
          if (mode === 'trigger') {
            const delay = Math.min(480, start * 42);
            return (
              <span key={key} aria-hidden="true" style={mask}>
                <span
                  style={{
                    display: 'inline-block',
                    transform: shown ? 'translate3d(0, 0, 0) skewY(0deg)' : 'translate3d(0, 112%, 0) skewY(7deg)',
                    transformOrigin: '0% 100%',
                    opacity: shown ? 1 : 0,
                    transition: `transform 0.76s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, opacity 0.52s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
                    ...wordStyle,
                  }}
                >
                  {w}
                </span>
              </span>
            );
          }
          const { t, e } = at(start);
          return (
            <span key={key} aria-hidden="true" style={mask}>
              <span
                style={{
                  display: 'inline-block',
                  transform: e >= 1 ? undefined : `translate3d(0, ${((1 - e) * 112).toFixed(2)}%, 0) skewY(${((1 - e) * 7).toFixed(2)}deg)`,
                  transformOrigin: '0% 100%',
                  opacity: Math.min(1, t * 3),
                  ...wordStyle,
                }}
              >
                {w}
              </span>
            </span>
          );
        }
        return (
          <span key={key} aria-hidden="true" style={{ ...mask, whiteSpace: 'nowrap' }}>
            {[...w].map((ch, ci) => {
              if (mode === 'trigger') {
                const step = slow ? 32 : 18;
                const cap = slow ? 950 : 540;
                const durT = slow ? 1.1 : 0.74;
                const durO = slow ? 0.75 : 0.48;
                const delay = Math.min(cap, (start + ci) * step);
                return (
                  <span
                    key={ci}
                    style={{
                      display: 'inline-block',
                      transform: shown ? 'translate3d(0, 0, 0) rotate(0deg)' : 'translate3d(0, 118%, 0) rotate(10deg)',
                      transformOrigin: '0% 100%',
                      opacity: shown ? 1 : 0,
                      transition: `transform ${durT}s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, opacity ${durO}s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
                      ...wordStyle,
                    }}
                  >
                    {ch}
                  </span>
                );
              }
              const { t, e } = at(start + ci);
              return (
                <span
                  key={ci}
                  style={{
                    display: 'inline-block',
                    transform: e >= 1 ? undefined : `translate3d(0, ${((1 - e) * 118).toFixed(2)}%, 0) rotate(${((1 - e) * 12).toFixed(2)}deg)`,
                    transformOrigin: '0% 100%',
                    opacity: Math.min(1, t * 2.5),
                    ...wordStyle,
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}
