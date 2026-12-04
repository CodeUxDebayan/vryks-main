import { useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { FOUNDERS } from '../data/studio';
import { JOURNAL_BACKDROPS, JOURNAL_PAPER, journalPage, mixHex } from './journal';

/* ─── Assets ──────────────────────────────────────────────────────────
   The plate and the car are separate exports of the same 16:9 frame, so
   they only stay registered if they crop as one unit — hence the shared
   full-bleed cover box below, rather than two independent images.
──────────────────────────────────────────────────────────────────────*/
const PLATE_SRC = '/why-choose-us.webp';
const CAR_SRC = '/why-choose-us-car.webp';
const BG_ASPECT = 16 / 9;

/* The headline sits high, above the car, so the words are never crossed;
   the car floats below it, a little to the right. */
const HEADER_TOP = 'calc(11% + 30px)';
const HEADER_NUDGE_X = '0%';

const HEADLINE_SIZE = 'clamp(2rem, 5.7vw, 7rem)';

const HEADLINE_LINE_1 = 'Why the discerning';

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
    tone: 'linear-gradient(170deg, #fde68a 0%, #fb923c 40%, #f472b6 100%)',
    body: 'Every frame art-directed. Every pixel accountable.',
  },
  {
    id: '03',
    title: 'Funnel-first',
    tone: 'linear-gradient(160deg, #6ee7f9 0%, #9ae6b4 50%, #fef08a 100%)',
    body: 'Beautiful is the baseline. Revenue is the brief.',
  },
  {
    id: '04',
    title: 'Founder-led crew',
    tone: 'linear-gradient(160deg, #fdba74 0%, #fb7185 55%, #f9a8d4 100%)',
    body: 'Three founders across strategy, creative and code. On every project.',
  },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Maps a raw progress value onto a [start, end] window, eased. */
const phase = (p: number, start: number, end: number) => smooth(clamp01((p - start) / (end - start)));

const SERIF = 'var(--font-serif)';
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
      <span className="wy-card__paper" aria-hidden="true" />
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
  const raw = controlled ? scrollProgress! : 1;
  const p = clamp01(raw);

  /* ── Outro ────────────────────────────────────────────────────────
     Past the end of the section the hand gathers into one stack in the
     centre, turns to clean paper and grows to the journal's cover page
     while the room takes on the journal's first colour. The diagnosis
     opens on exactly that page. */
  const outro = clamp01((raw - 1) / 0.18);
  const gather = smooth(clamp01(outro / 0.45));
  const paper = smooth(clamp01((outro - 0.3) / 0.3));
  const grow = smooth(clamp01((outro - 0.45) / 0.45));
  const room = smooth(clamp01((outro - 0.35) / 0.55));
  const setLeave = 1 - smooth(clamp01(outro / 0.4));
  const vw = typeof window === 'undefined' ? 1440 : window.innerWidth;
  const vh = typeof window === 'undefined' ? 900 : window.innerHeight;
  const page = journalPage(vw, vh, isMobile);
  const cardW = Math.min(266, Math.max(214, vw * 0.17));
  const cardH = cardW / 0.76;
  const lift = Math.min(56, Math.max(28, vh * 0.05));
  const spread = Math.min(vw * 0.156, 244);
  const pageScale = 1 + (page.h / cardH - 1) * grow;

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

  /* The car's float: a slow sine on a clock, read twice, once as height and
     once as opacity, so the two can never drift apart. */
  const float = useMotionValue(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      float.set(Math.sin(((now - start) / 1000) * ((Math.PI * 2) / 9)));
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [float]);
  const floatY = useTransform(float, [-1, 1], ['-3.2%', '3.2%']);
  const floatOpacity = useTransform(float, [-1, 1], [0.28, 1]);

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
        background: mixHex('#04040a', JOURNAL_BACKDROPS[0], room),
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
          opacity: setLeave,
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
            And why they never settle for less after.
          </div>
        </motion.div>

        {/* The car floats below the headline, clear of the words. Its opacity
            follows its height: lower in the float, more solid. */}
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
            translate: '9% 1%',
          }}
        >
          <motion.img
            src={CAR_SRC}
            alt=""
            draggable={false}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              userSelect: 'none',
              pointerEvents: 'none',
              y: floatY,
              opacity: floatOpacity,
            }}
          />
        </motion.div>
      </div>

      <Bands reveal={phase(p, 0.1, 0.36) * setLeave} />

      {/* Cards: a fanned hand on desktop, a 2x2 grid on mobile. */}
      {isMobile ? (
        <>
          <div className="wy-grid" style={{ opacity: 1 - gather }}>
            {REASONS.map((reason, i) => {
              const reveal = phase(p, 0.24 + i * 0.08, 0.4 + i * 0.08);
              return (
                <div key={reason.id} style={{ opacity: reveal, transform: `translateY(${(1 - reveal) * 18}px) scale(${1 - gather * 0.4})` }}>
                  <ReasonCard reason={reason} compact />
                </div>
              );
            })}
          </div>
          {outro > 0 && (
            <div
              className="wy-page"
              style={{
                width: page.w,
                height: page.h,
                top: page.cy - page.h / 2,
                opacity: smooth(clamp01(outro / 0.4)),
                transform: `translateX(-50%) scale(${0.35 + 0.65 * grow})`,
                background: JOURNAL_PAPER,
              }}
            />
          )}
        </>
      ) : (
        <motion.div className="wy-fan" style={{ x: cardX, scale: cardsScale }}>
          {REASONS.map((reason, i) => {
            const k = i - (REASONS.length - 1) / 2;
            const reveal = phase(p, 0.24 + i * 0.08, 0.44 + i * 0.08);
            // Gathered: every card stacks on the page's centre, square to the frame.
            const dx = -k * spread * gather;
            const dy = (page.cy - (vh + lift - cardH / 2)) * gather;
            return (
              <div
                key={reason.id}
                className="wy-slot"
                data-gather={outro > 0 || undefined}
                style={{
                  ['--k' as string]: k,
                  ['--rot' as string]: `${k * 7 * (1 - gather)}deg`,
                  ['--drop' as string]: `${Math.abs(k) * Math.abs(k) * 14 * (1 - gather)}px`,
                  ['--paper' as string]: paper,
                  ['--radius' as string]: `${30 - 22 * grow}px`,
                  zIndex: outro > 0 ? 10 + i : 10 - Math.round(Math.abs(k) * 2),
                  opacity: reveal,
                  transform: `translate(${dx.toFixed(1)}px, ${((1 - reveal) * 180 + dy).toFixed(1)}px) scale(${pageScale.toFixed(4)})`,
                  pointerEvents: reveal > 0.05 && outro === 0 ? 'auto' : 'none',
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
          fontFamily: SANS,
          fontSize: isMobile ? '11px' : '13px',
          letterSpacing: '0.01em',
          color: '#ffffff',
          opacity: phase(p, 0.12, 0.3) * setLeave,
          pointerEvents: 'none',
          whiteSpace: 'nowrap',
        }}
      >
        {Math.round(p * 284)} km/h. Scroll faster.
      </div>
    </div>
  );
}

