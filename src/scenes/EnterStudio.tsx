import { useState, type CSSProperties } from 'react';
import { motion, useTransform, useMotionValueEvent } from 'motion/react';
import { playhead } from '../experience/stage';
import { bezier, phase } from '../lib/math';

const expoOut = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));

/** The glowing keyhole on door.webp (1024×1535), in percent of the door: the camera dollies into it. */
const KEYHOLE = '73.8% 60.4%';
/** The set slides in from the right on the same curve the hero slides out on. */
const slideEase = bezier(0.76, 0, 0.24, 1);

/** Lines rising out of their own masks on their own smooth easing once triggered by scroll. */
function Lines({ lines, progress, lineStyle }: { lines: string[]; progress: number; lineStyle: CSSProperties }) {
  const shown = progress > 0.04;
  return (
    <div aria-label={lines.join(' ')}>
      {lines.map((line, i) => (
        <div key={i} aria-hidden="true" style={{ overflow: 'hidden', padding: '0 0.36em 0.1em 0.12em', margin: '0 -0.36em -0.1em -0.12em' }}>
          <div
            style={{
              transform: shown ? 'translate3d(0, 0%, 0)' : 'translate3d(0, 108%, 0)',
              opacity: shown ? 1 : 0,
              transition: `transform 0.78s cubic-bezier(0.16, 1, 0.3, 1) ${i * 110}ms, opacity 0.52s cubic-bezier(0.16, 1, 0.3, 1) ${i * 110}ms`,
              ...lineStyle,
            }}
          >
            {line}
          </div>
        </div>
      ))}
    </div>
  );
}

const STATEMENTS: { lines: string[]; at: [number, number]; place: CSSProperties; style: CSSProperties }[] = [
  {
    lines: ['A studio builds worlds.', 'An agency executes briefs.'],
    at: [0.4, 0.5],
    place: { top: 'clamp(5.5rem, 15vh, 17vh)', left: 'clamp(1.5rem, 5.5vw, 5.5rem)' },
    style: { fontFamily: 'var(--font-serif)', fontStyle: 'normal', fontWeight: 400, fontSize: 'clamp(28px, 3vw, 44px)', letterSpacing: '-0.02em', lineHeight: 1.08, color: '#fff' },
  },
  {
    lines: ['VRYKS is a creative and media studio,', 'born in India and working', 'with brands across the world.'],
    at: [0.48, 0.58],
    place: { top: 'clamp(12.5rem, 33vh, 36vh)', left: 'clamp(1.5rem, 5.5vw, 5.5rem)' },
    style: { fontFamily: 'var(--font-sans)', fontStyle: 'normal', fontWeight: 400, fontSize: 'clamp(18px, 1.65vw, 24px)', letterSpacing: '-0.02em', lineHeight: 1.38, color: 'rgba(245,245,240,0.84)' },
  },
  {
    lines: ['We exist to make brands people remember,', 'and to make sure that memory turns into sales.'],
    at: [0.56, 0.66],
    place: { top: 'clamp(18.5rem, 48vh, 52vh)', left: 'clamp(1.5rem, 5.5vw, 5.5rem)' },
    style: { fontFamily: 'var(--font-sans)', fontStyle: 'normal', fontWeight: 300, fontSize: 'clamp(15px, 1.3vw, 19px)', letterSpacing: '-0.01em', lineHeight: 1.45, color: 'rgba(245,245,240,0.66)' },
  },
  {
    lines: ['The people who plan your brand', 'also make the work.'],
    at: [0.62, 0.72],
    place: { bottom: 'clamp(3.6rem, 11vh, 14vh)', right: 'clamp(1.5rem, 5.5vw, 5.5rem)', textAlign: 'right' },
    style: { fontFamily: 'var(--font-sans)', fontStyle: 'normal', fontWeight: 500, fontSize: 'clamp(22px, 2.3vw, 34px)', letterSpacing: '-0.03em', lineHeight: 1.2, color: '#fff' },
  },
];

/**
 * Enter the studio. The room slides in from the right as the hero leaves; a
 * spotlight finds a carved door while the studio
 * speaks in a staircase of lines that stay once read, and the camera dollies
 * into the glowing keyhole until its light is the whole frame. The door
 * floats gently while you read and steadies as the camera commits.
 */
export function EnterStudioScene() {
  const s = useTransform(playhead, [0.08, 0.2], [0, 1]);
  const [p, setP] = useState(() => s.get());
  useMotionValueEvent(s, 'change', setP);

  const overlay = useTransform(s, [0.93, 1], [1, 0]);
  const x = useTransform(s, (v) => `${(1 - slideEase(phase(v, 0, 0.18))) * 100}vw`);

  const spot = expoOut(phase(p, 0.16, 0.34));
  const emerge = expoOut(phase(p, 0.2, 0.4));
  // The dive is quick, and the door itself fades as it grows so its pixels
  // never show; the keyhole's light runs into a slit that opens into the frame.
  const dolly = phase(p, 0.8, 0.9);
  const doorFade = 1 - phase(dolly, 0.02, 0.35);
  const neon = phase(p, 0.7, 0.8);
  const whiteout = phase(p, 0.86, 0.91) * (1 - phase(p, 0.95, 1));
  const textFade = 1 - phase(p, 0.72, 0.82);
  const doorScale = (0.94 + 0.06 * emerge) * (1 + dolly ** 2.4 * 24);
  // The door settles a little lower as you read, then recentres for the dolly.
  const settle = phase(p, 0.3, 0.72);
  const drift = (settle * settle * (3 - 2 * settle) * 7 * (1 - dolly)).toFixed(3);

  return (
    <motion.div style={{ position: 'absolute', inset: 0, opacity: overlay, x, zIndex: 15, pointerEvents: 'none', overflow: 'hidden' }}>
      <div className="studio-room" aria-hidden="true">
        <div className="studio-room__spot" style={{ opacity: spot * (1 - dolly) }} />
        <div className="studio-room__floor" style={{ opacity: emerge * (1 - dolly), transform: `translate(-50%, calc(-50% + ${drift}vh))` }} />
      </div>

      {/* Always mounted so the image is decoded long before it is lit. */}
      <div
        className="studio-door"
        style={{
          opacity: Math.min(1, emerge * 1.3),
          visibility: p >= 0.96 ? 'hidden' : 'visible',
          transform: `translate(-50%, calc(-50% + ${(1 - emerge) * 5}vh + ${drift}vh)) scale(${doorScale})`,
          transformOrigin: KEYHOLE,
          ['--amp' as string]: (1 - phase(p, 0.68, 0.8)).toFixed(3),
        }}
      >
        <img src="/door.webp" alt="A carved white door" className="studio-door__img" decoding="async" fetchPriority="high" draggable={false} style={{ opacity: doorFade }} />
        <span className="studio-door__neon" style={{ opacity: neon, transform: `translate(-50%, -50%) scale(${(1 + dolly ** 2 * 4).toFixed(2)})` }} />
      </div>

      <div className="studio-whiteout" style={{ opacity: whiteout }} />

      <div style={{ position: 'absolute', inset: 0, zIndex: 20, opacity: textFade }}>
        {STATEMENTS.map((st, i) => {
          const local = phase(p, st.at[0], st.at[1]);
          return (
            <div key={i} className={`studio-line studio-line--${i}`} style={{ position: 'absolute', maxWidth: 560, ...st.place }}>
              <Lines lines={st.lines} progress={local} lineStyle={st.style} />
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
