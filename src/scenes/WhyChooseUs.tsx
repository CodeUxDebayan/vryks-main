import { useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { FOUNDERS } from '../data/studio';

/* ─── Assets ──────────────────────────────────────────────────────────
   The plate and the car are separate exports of the same 16:9 frame, so
   they only stay registered if they crop as one unit — hence the shared
   full-bleed cover box below, rather than two independent images.
──────────────────────────────────────────────────────────────────────*/
const PLATE_SRC = '/why-choose-us.webp';
const CAR_SRC = '/why-choose-us-car.webp';
const BG_ASPECT = 16 / 9;

/* The car sits at roughly 66% across and 36% down the plate, spanning
   59–74% horizontally. The headline is sized and parked so the car floats
   over the middle of "Discerning" — between the "Discern" and the "ing":

       Why the Discern [car] ing
              Choose us!

   HEADER_TOP lines the car up with the first line's optical centre.
   HEADER_NUDGE_X slides the block a hair if the break lands off-centre
   under your machine's rendering of the serif. */
const HEADER_TOP = '30%';
const HEADER_NUDGE_X = '0%';

/* Wide enough that the "Discern|ing" break falls under the car. Shrinking
   this pulls the break left, away from it. */
const HEADLINE_SIZE = 'clamp(2rem, 5.7vw, 7rem)';

/* The car threads through the word: everything up to the tail passes behind
   it, and these last letters ride in front. Derived from one string so the
   two stacked copies of the line can never fall out of sync. */
const HEADLINE_LINE_1 = 'Why the Discerning';
const HEADLINE_TAIL = 'ng';
const HEADLINE_LEAD = HEADLINE_LINE_1.slice(0, -HEADLINE_TAIL.length);

const REASONS = [
  {
    id: '01',
    title: 'Aggressive by design',
    tone: 'linear-gradient(160deg, #eaff00 0%, #b8f36a 34%, #6ee7c8 72%, #93c5fd 100%)',
    body: 'We build positioning that takes lanes, not seats.',
  },
  {
    id: '02',
    title: 'Film-grade craft',
    tone: 'linear-gradient(170deg, #fde68a 0%, #fb923c 34%, #f472b6 70%, #c4b5fd 100%)',
    body: 'Every frame art-directed. Every pixel accountable.',
  },
  {
    id: '03',
    title: 'Funnel-first',
    tone: 'linear-gradient(160deg, #6ee7f9 0%, #a5b4fc 46%, #f9a8d4 100%)',
    body: 'Beautiful is the baseline. Revenue is the brief.',
  },
  {
    id: '04',
    title: 'Founder-led crew',
    tone: 'linear-gradient(160deg, #60a5fa 0%, #a78bfa 40%, #f472b6 74%, #fdba74 100%)',
    body: 'Three founders across strategy, creative and code. On every project.',
  },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Maps a raw progress value onto a [start, end] window, eased. */
const phase = (p: number, start: number, end: number) => smooth(clamp01((p - start) / (end - start)));

const SERIF = 'var(--font-serif)';
const MONO = 'var(--font-mono)';
const SANS = 'var(--font-sans)';

/* Both stacked copies of line one must measure identically, so the metrics
   live in one place. */
const HEADLINE_LINE: React.CSSProperties = {
  fontFamily: SERIF,
  fontSize: HEADLINE_SIZE,
  fontWeight: 500,
  lineHeight: 1.04,
  letterSpacing: '-0.02em',
  color: '#ffffff',
  whiteSpace: 'nowrap',
};

/* ─── Bands ─────────────────────────────────────────────────────────
   A ribbon of fine lines flowing across the lower frame. Each path spans
   two periods of the wave, so sliding the strip left by half its width
   loops seamlessly; only the transform animates. */
const BAND_LINES = 30;
const BAND_PERIOD = 1440;
const BAND_PATHS = Array.from({ length: BAND_LINES }, (_, k) => {
  const pts: string[] = [];
  for (let x = 0; x <= BAND_PERIOD * 2; x += 24) {
    const a = (x / BAND_PERIOD) * Math.PI * 2;
    // The gap between lines breathes along the wave, so the ribbon twists.
    const y = 600 + k * 7.5 * (0.55 + 0.45 * Math.cos(a)) + 70 * Math.sin(a + k * 0.045);
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return `M${pts.join('L')}`;
});

function Bands({ reveal }: { reveal: number }) {
  return (
    <div className="wy-bands" aria-hidden="true" style={{ opacity: reveal, transform: `translateY(${((1 - reveal) * 40).toFixed(1)}px)` }}>
      <svg className="wy-bands__strip" viewBox={`0 0 ${BAND_PERIOD * 2} 900`} preserveAspectRatio="none">
        {BAND_PATHS.map((d, k) => (
          <path key={k} d={d} style={{ opacity: 0.25 + 0.75 * Math.sin((k / (BAND_LINES - 1)) * Math.PI) }} />
        ))}
      </svg>
    </div>
  );
}

/* ─── Reason cards ──────────────────────────────────────────────────
   Tall glossy cards on soft gradients, fanned across the bottom of the
   frame. Hover lives in CSS so lift, tilt and shadow ease together. */
const CREW = FOUNDERS.map((f) => f.name[0]);

function ReasonCard({ reason, compact = false }: { reason: (typeof REASONS)[number]; compact?: boolean }) {
  return (
    <article className={`wy-card${compact ? ' wy-card--compact' : ''}`} style={{ ['--tone' as string]: reason.tone }}>
      <header className="wy-card__top">
        <div>
          <h3 className="wy-card__title">{reason.title}</h3>
          <p className="wy-card__sub">{reason.body}</p>
        </div>
        {!compact && (
          <span className="wy-card__crew" aria-label="Founder-led">
            {CREW.map((c) => (
              <i key={c}>{c}</i>
            ))}
          </span>
        )}
      </header>
      <div className="wy-card__meta">
        <span>Reason</span>
        <strong>{reason.id} / 04</strong>
      </div>
      <span className="wy-card__numeral" aria-hidden="true">
        {reason.id}
      </span>
    </article>
  );
}

/* ─── Section ───────────────────────────────────────────────────────── */
export interface WhyChooseUsSceneProps {
  /** 0 → 1 from Home's scroll timeline. Omitted (standalone route) renders
   *  the section fully revealed. */
  scrollProgress?: number;
}

export function WhyChooseUsScene({ scrollProgress }: WhyChooseUsSceneProps = {}) {
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 768 : false));

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  const controlled = scrollProgress !== undefined;
  const p = controlled ? clamp01(scrollProgress!) : 1;

  const sceneIn = phase(p, 0.0, 0.16);
  const headerIn = phase(p, 0.08, 0.32);

  /* ── Dolly ────────────────────────────────────────────────────────
     Entering the section is a push into the frame: every layer starts
     oversized and settles to 1, the nearer ones travelling further so
     they appear to rush past the plate. All of them land on exactly 1
     at the end of the move, so the car and the headline are perfectly
     registered with the plate at rest — the parallax only exists while
     something is moving to hide it. */
  const dolly = phase(p, 0.0, 0.42);
  const plateScale = 1.14 - 0.14 * dolly;
  const carScale = 1.22 - 0.22 * dolly;
  const headScale = 1.30 - 0.30 * dolly;
  const cardsScale = 0.93 + 0.07 * dolly;

  /* Depth of field: the plate resolves as we arrive. */
  const plateBlur = (1 - dolly) * 5;

  /* ── Pointer parallax ─────────────────────────────────────────────
     Motion values, not state — the pointer must not re-render the tree.
     Amplitudes rise with depth: plate least, headline most. */
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 55, damping: 20, mass: 0.7 };
  const sx = useSpring(px, spring);
  const sy = useSpring(py, spring);

  const plateX = useTransform(sx, [-1, 1], [12, -12]);
  const plateY = useTransform(sy, [-1, 1], [8, -8]);
  const carX = useTransform(sx, [-1, 1], [26, -26]);
  const carY = useTransform(sy, [-1, 1], [16, -16]);
  const headX = useTransform(sx, [-1, 1], [38, -38]);
  const headY = useTransform(sy, [-1, 1], [22, -22]);
  const cardX = useTransform(sx, [-1, 1], [8, -8]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    px.set((e.clientX / window.innerWidth) * 2 - 1);
    py.set((e.clientY / window.innerHeight) * 2 - 1);
  };

  const handlePointerLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        position: controlled ? 'absolute' : 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: '#04040a',
        opacity: sceneIn,
      }}
    >
      {/* Full-bleed cover box. Plate, headline and car all live inside it so
          the car/word overlap holds however the frame crops. */}
      <div
        style={{
          position: 'absolute',
          width: isMobile ? `max(125%, ${(58 * BG_ASPECT).toFixed(2)}vh)` : `max(100%, ${(100 * BG_ASPECT).toFixed(2)}vh)`,
          left: '50%',
          top: isMobile ? '28%' : '50%',
          transform: 'translate(-50%, -50%)',
        }}
      >
        {/* Plate stays in flow so it keeps defining the cover box height —
            transforms do not affect layout, so the box is unaffected. */}
        <motion.div
          style={{
            x: plateX,
            y: plateY,
            scale: plateScale,
            filter: plateBlur > 0.05 ? `blur(${plateBlur.toFixed(2)}px)` : undefined,
            transformOrigin: '66% 36%',
          }}
        >
          <img
            src={PLATE_SRC}
            alt=""
            draggable={false}
            style={{ display: 'block', width: '100%', height: 'auto', userSelect: 'none' }}
          />
        </motion.div>

        {/* Headline sits under the car in z, so the car occludes the middle
            of "Discerning" as it floats. */}
        <motion.div
          style={{
            position: 'absolute',
            left: HEADER_NUDGE_X,
            right: 0,
            top: HEADER_TOP,
            zIndex: 1,
            textAlign: 'center',
            opacity: headerIn,
            x: headX,
            y: headY,
            scale: headScale,
            transformOrigin: '66% 40%',
            pointerEvents: 'none',
          }}
        >
          <div style={HEADLINE_LINE}>{HEADLINE_LINE_1}</div>
          <div style={HEADLINE_LINE}>Choose us!</div>

          <div
            style={{
              fontFamily: SANS,
              fontSize: 'clamp(11px, 0.95vw, 15px)',
              letterSpacing: '0.02em',
              color: 'rgba(235,235,245,0.55)',
              marginTop: 'clamp(12px, 1.2vw, 20px)',
              whiteSpace: 'nowrap',
            }}
          >
            — and why they never settle for less thereafter.
          </div>
        </motion.div>

        {/* Car rides above the headline. The wrapper owns the dolly and the
            pointer parallax; the image owns the float — they are separate
            elements because `y` is a single transform channel and one would
            otherwise overwrite the other. */}
        <motion.div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 2,
            x: carX,
            y: carY,
            scale: carScale,
            transformOrigin: '66% 36%',
            pointerEvents: 'none',
          }}
        >
          <motion.img
            src={CAR_SRC}
            alt=""
            draggable={false}
            animate={{ y: ['-1.3%', '1.3%'] }}
            transition={{ duration: 10, ease: 'easeInOut', repeat: Infinity, repeatType: 'reverse' }}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              userSelect: 'none',
              pointerEvents: 'none',
            }}
          />
        </motion.div>

        {/* The tail of "Discerning" again, this time ABOVE the car, so the
            car threads through the word instead of sitting flatly in front
            of it. The lead is rendered but hidden: it still takes up its
            exact width, so these glyphs land precisely on their twins in the
            layer underneath. Same transforms, same metrics, same motion
            values — nothing here can drift out of register. */}
        <motion.div
          aria-hidden
          style={{
            position: 'absolute',
            left: HEADER_NUDGE_X,
            right: 0,
            top: HEADER_TOP,
            zIndex: 3,
            textAlign: 'center',
            opacity: headerIn,
            x: headX,
            y: headY,
            scale: headScale,
            transformOrigin: '66% 40%',
            pointerEvents: 'none',
          }}
        >
          <div style={HEADLINE_LINE}>
            <span style={{ visibility: 'hidden' }}>{HEADLINE_LEAD}</span>
            {HEADLINE_TAIL}
          </div>
        </motion.div>
      </div>

      <Bands reveal={phase(p, 0.1, 0.36)} />

      {/* Cards: a fanned hand on desktop, a 2x2 grid on mobile. */}
      {isMobile ? (
        <div className="wy-grid">
          {REASONS.map((reason, i) => {
            const reveal = phase(p, 0.24 + i * 0.08, 0.4 + i * 0.08);
            return (
              <div key={reason.id} style={{ opacity: reveal, transform: `translateY(${(1 - reveal) * 18}px)` }}>
                <ReasonCard reason={reason} compact />
              </div>
            );
          })}
        </div>
      ) : (
        <motion.div className="wy-fan" style={{ x: cardX, scale: cardsScale }}>
          {REASONS.map((reason, i) => {
            const k = i - (REASONS.length - 1) / 2;
            const reveal = phase(p, 0.24 + i * 0.08, 0.44 + i * 0.08);
            return (
              <div
                key={reason.id}
                className="wy-slot"
                style={{
                  ['--k' as string]: k,
                  ['--rot' as string]: `${k * 7}deg`,
                  ['--drop' as string]: `${Math.abs(k) * Math.abs(k) * 14}px`,
                  zIndex: 10 - Math.round(Math.abs(k) * 2),
                  opacity: reveal,
                  transform: `translateY(${((1 - reveal) * 180).toFixed(1)}px)`,
                  pointerEvents: reveal > 0.05 ? 'auto' : 'none',
                }}
              >
                <ReasonCard reason={reason} />
              </div>
            );
          })}
        </motion.div>
      )}

      {/* Speedometer in crisp white font on the bottom-left */}
      <div
        style={{
          position: 'absolute',
          top: isMobile ? 'auto' : 'clamp(84px, 12vh, 112px)',
          bottom: isMobile ? '1rem' : 'auto',
          right: isMobile ? 'auto' : '2.5rem',
          left: isMobile ? '1rem' : 'auto',
          zIndex: 6,
          fontFamily: MONO,
          fontSize: isMobile ? '9.5px' : '11px',
          letterSpacing: '0.16em',
          color: '#ffffff',
          opacity: phase(p, 0.12, 0.3),
          pointerEvents: 'none',
          whiteSpace: 'nowrap',
          textShadow: '0 2px 10px rgba(0,0,0,0.8)',
        }}
      >
        VELOCITY · {Math.round(p * 284)} KM/H · SCROLL FASTER.
      </div>
    </div>
  );
}

