import { useState, type CSSProperties } from 'react';
import { motion, useTransform, useMotionValueEvent } from 'motion/react';
import { playhead } from '../experience/stage';
import { phase } from '../lib/math';

const expoOut = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));

/**
 * The hinge edge of the leaf in enter_door.webp (1024×1536), where the light
 * leaks out: from the top of the leaf to the bottom, in image pixels.
 */
const SEAM = { x1: 320, y1: 243, x2: 298, y2: 1446 };
/** The point on the seam the camera dollies into, in percent of the door. */
const SEAM_FOCUS = '30.2% 57%';

/** Lines rising out of their own masks, quartic ease-out. */
function Lines({ lines, progress, lineStyle, dim }: { lines: string[]; progress: number; lineStyle: CSSProperties; dim: number }) {
  return (
    <div style={{ opacity: 1 - dim * 0.62, transition: 'opacity 0.4s cubic-bezier(0.22, 1, 0.36, 1)' }} aria-label={lines.join(' ')}>
      {lines.map((line, i) => {
        const t = phase(progress, i * 0.18, 1);
        const e = 1 - (1 - t) ** 4;
        return (
          <div key={i} aria-hidden="true" style={{ overflow: 'hidden', padding: '0 0.36em 0.1em 0.12em', margin: '0 -0.36em -0.1em -0.12em' }}>
            <div style={{ transform: `translate3d(0, ${(1 - e) * 108}%, 0)`, opacity: Math.min(1, t * 1.8), ...lineStyle }}>{line}</div>
          </div>
        );
      })}
    </div>
  );
}

const STATEMENTS: { lines: string[]; at: [number, number]; place: CSSProperties; style: CSSProperties }[] = [
  {
    lines: ['You are not', 'hiring another agency.'],
    at: [0.4, 0.5],
    place: { top: 'clamp(4.8rem, 14vh, 18vh)', left: 'clamp(1.25rem, 5.5vw, 5.5rem)' },
    style: { fontFamily: 'var(--font-sans)', fontWeight: 500, fontSize: 'clamp(28px, 3.4vw, 50px)', letterSpacing: '-0.035em', lineHeight: 1.04, color: '#fff' },
  },
  {
    lines: ['You are entering a studio', 'where creativity meets strategy.'],
    at: [0.48, 0.58],
    place: { top: 'clamp(11rem, 33vh, 36vh)', left: 'clamp(2.5rem, 11vw, 11rem)' },
    style: { fontFamily: 'var(--font-sans)', fontWeight: 300, fontSize: 'clamp(16px, 1.6vw, 22px)', lineHeight: 1.45, color: 'rgba(245,245,240,0.82)' },
  },
  {
    lines: ['We design brand experiences that', 'leave a cinematic impression.'],
    at: [0.56, 0.66],
    place: { top: 'clamp(15rem, 48vh, 52vh)', left: 'clamp(3.5rem, 17vw, 17rem)' },
    style: { fontFamily: 'var(--font-sans)', fontWeight: 300, fontSize: 'clamp(14px, 1.3vw, 18px)', lineHeight: 1.5, color: 'rgba(245,245,240,0.6)' },
  },
  {
    lines: ['Every system is engineered', 'for high-impact results.'],
    at: [0.62, 0.72],
    place: { bottom: 'clamp(3.6rem, 11vh, 14vh)', right: 'clamp(1.25rem, 5.5vw, 5.5rem)', textAlign: 'right' },
    style: { fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 'clamp(24px, 2.6vw, 38px)', lineHeight: 1.25, color: '#fff' },
  },
];

/**
 * Enter the studio. A spotlight finds a baroque door in a dark room; light
 * sweeps its carving while the studio speaks in a staircase of lines. The door
 * never opens: the only way in is the seam of light along its hinge, and the
 * camera dollies into it until the gap is the whole frame.
 */
export function EnterStudioScene() {
  const s = useTransform(playhead, [0.08, 0.2], [0, 1]);
  const [p, setP] = useState(() => s.get());
  useMotionValueEvent(s, 'change', setP);

  const overlay = useTransform(s, [0.02, 0.14, 0.93, 1], [0, 1, 1, 0]);

  const spot = expoOut(phase(p, 0.16, 0.34));
  const emerge = expoOut(phase(p, 0.2, 0.4));
  const sweep = phase(p, 0.36, 0.52);
  // The seam brightens as the camera commits to it, then becomes the frame.
  const seam = 0.35 + 0.65 * phase(p, 0.62, 0.82);
  const dolly = phase(p, 0.72, 0.93);
  const widen = phase(p, 0.86, 0.93);
  const whiteout = phase(p, 0.88, 0.93) * (1 - phase(p, 0.95, 1));
  const words = 1 - phase(p, 0.7, 0.78);
  const doorScale = (0.94 + 0.06 * emerge) * (1 + dolly ** 2.2 * 16);
  // The door settles a little lower as you read, then recentres for the dolly.
  const settle = phase(p, 0.3, 0.72);
  const drift = (settle * settle * (3 - 2 * settle) * 7 * (1 - dolly)).toFixed(3);

  return (
    <motion.div style={{ position: 'absolute', inset: 0, opacity: overlay, zIndex: 15, pointerEvents: 'none', overflow: 'hidden' }}>
      <div className="studio-room" aria-hidden="true">
        <div className="studio-room__spot" style={{ opacity: spot * (1 - dolly) }} />
        <div className="studio-room__floor" style={{ opacity: emerge * (1 - dolly), transform: `translate(-50%, calc(-50% + ${drift}vh))` }} />
      </div>

      {emerge > 0 && (
        <div
          className="studio-door"
          style={{
            opacity: Math.min(1, emerge * 1.3),
            transform: `translate(-50%, calc(-50% + ${(1 - emerge) * 5}vh + ${drift}vh)) scale(${doorScale})`,
            transformOrigin: SEAM_FOCUS,
          }}
        >
          <img src="/enter_door.webp" alt="A carved baroque door" className="studio-door__img" decoding="async" draggable={false} />
          <div className="studio-door__sheen" style={{ transform: `translateX(${-120 + sweep * 260}%) skewX(-18deg)`, opacity: sweep > 0 && sweep < 1 ? 1 : 0 }} />
          <svg className="studio-door__seam" viewBox="0 0 1024 1536" preserveAspectRatio="none" aria-hidden="true" style={{ opacity: seam }}>
            <line x1={SEAM.x1} y1={SEAM.y1} x2={SEAM.x2} y2={SEAM.y2} className="seam-halo" />
            <line x1={SEAM.x1} y1={SEAM.y1} x2={SEAM.x2} y2={SEAM.y2} className="seam-core" />
          </svg>
          <div className="studio-door__slit" style={{ opacity: phase(p, 0.8, 0.88), transform: `translateX(-50%) rotate(1.05deg) scaleX(${1 + widen ** 2 * 90})` }} />
        </div>
      )}

      <div className="studio-whiteout" style={{ opacity: whiteout }} />

      <div style={{ position: 'absolute', inset: 0, zIndex: 20, opacity: words }}>
        {STATEMENTS.map((st, i) => {
          const local = phase(p, st.at[0], st.at[1]);
          const next = STATEMENTS[i + 1];
          const dim = next ? phase(p, next.at[0], next.at[0] + 0.06) : 0;
          return (
            <div key={i} className={`studio-line studio-line--${i}`} style={{ position: 'absolute', maxWidth: 560, ...st.place }}>
              <Lines lines={st.lines} progress={local} lineStyle={st.style} dim={dim} />
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
