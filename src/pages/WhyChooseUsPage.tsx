import { useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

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
    artifact: 'sticky' as const,
    body: 'We build positioning that takes lanes, not seats.',
    pos: { top: '14vh', left: '3.5vw' } as React.CSSProperties,
    rot: -3.2,
  },
  {
    id: '02',
    title: 'Film-grade craft',
    artifact: 'polaroid' as const,
    body: 'Every frame art-directed. Every pixel accountable.',
    pos: { bottom: '5vh', left: '24vw' } as React.CSSProperties,
    rot: 2.4,
  },
  {
    id: '03',
    title: 'Funnel-first',
    artifact: 'receipt' as const,
    body: 'Beautiful is the baseline. Revenue is the brief.',
    pos: { bottom: '8vh', left: '51vw' } as React.CSSProperties,
    rot: -1.8,
  },
  {
    id: '04',
    title: 'Multinational crew',
    artifact: 'ticket' as const,
    body: 'Strategy, story and code across four time zones.',
    pos: { top: '38vh', right: '3.5vw' } as React.CSSProperties,
    rot: -2.6,
  },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Maps a raw progress value onto a [start, end] window, eased. */
const phase = (p: number, start: number, end: number) => smooth(clamp01((p - start) / (end - start)));

const SERIF = '"Apple Garamond", "Scholar", Georgia, "Times New Roman", serif';
const MONO = '"Space Mono", ui-monospace, monospace';
const SANS = '"Space Grotesk", "Lil Grotesk", "Inter", sans-serif';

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

/* ─── Individual Floating Tactile Components ────────────────────────── */
function StickyNoteCard({
  reason,
  reveal,
  hovered,
  setHovered,
}: {
  reason: typeof REASONS[number];
  reveal: number;
  hovered: boolean;
  setHovered: (v: boolean) => void;
}) {
  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative',
        flex: '0 1 auto',
        width: 'clamp(250px, 23vw, 315px)',
        padding: 'clamp(22px, 2.2vw, 28px) clamp(20px, 2vw, 26px)',
        background: '#f5f0e3',
        color: '#141416',
        borderRadius: '4px',
        boxShadow: hovered
          ? '0 28px 60px rgba(0,0,0,0.75), 0 4px 12px rgba(0,0,0,0.4)'
          : '0 18px 40px rgba(0,0,0,0.6)',
        opacity: reveal,
        zIndex: hovered ? 20 : 1,
        transform: `translateY(${(1 - reveal) * 34 + (hovered ? -8 : 0)}px) rotate(${hovered ? 0 : -2.5}deg) scale(${hovered ? 1.04 : 1})`,
        transition: 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.45s ease',
        pointerEvents: reveal > 0.05 ? 'auto' : 'none',
        cursor: 'pointer',
        userSelect: 'none',
      }}
    >
      {/* Translucent Amber Sticky Tape on Top */}
      <div
        style={{
          position: 'absolute',
          top: '-13px',
          left: '50%',
          transform: `translateX(-50%) rotate(${hovered ? '-1deg' : '2deg'})`,
          width: '82px',
          height: '24px',
          background: 'rgba(236, 165, 42, 0.85)',
          boxShadow: '0 2px 6px rgba(0,0,0,0.22)',
          backdropFilter: 'blur(2px)',
          transition: 'transform 0.4s ease',
        }}
      />

      <span
        style={{
          display: 'block',
          fontFamily: MONO,
          fontSize: '10px',
          letterSpacing: '0.2em',
          color: 'rgba(20, 20, 22, 0.48)',
          marginBottom: '6px',
        }}
      >
        {reason.id}
      </span>

      <h3
        style={{
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: 'clamp(17px, 1.35vw, 22px)',
          lineHeight: 1.1,
          letterSpacing: '-0.025em',
          textTransform: 'uppercase',
          color: '#141416',
          margin: '0 0 8px 0',
        }}
      >
        {reason.title}
      </h3>

      <p
        style={{
          fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
          fontSize: 'clamp(11.5px, 0.85vw, 13.5px)',
          lineHeight: 1.45,
          color: '#3f3f46',
          margin: 0,
        }}
      >
        {hovered ? reason.body : 'Senior specialists only. Zero junior handoffs.'}
      </p>
    </article>
  );
}

function TornReceiptCard({
  reason,
  reveal,
  hovered,
  setHovered,
}: {
  reason: typeof REASONS[number];
  reveal: number;
  hovered: boolean;
  setHovered: (v: boolean) => void;
}) {
  const items = [
    ['Pipeline', 'Revenue'],
    ['Recall', 'Weekly'],
  ];

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative',
        flex: '0 1 auto',
        width: 'clamp(250px, 23vw, 315px)',
        padding: 'clamp(20px, 2vw, 26px) clamp(20px, 2vw, 26px) clamp(28px, 2.8vw, 36px)',
        background: '#f2eee4',
        color: '#18181b',
        clipPath:
          'polygon(0% 0%, 100% 0%, 100% 91%, 95% 100%, 90% 91%, 85% 100%, 80% 91%, 75% 100%, 70% 91%, 65% 100%, 60% 91%, 55% 100%, 50% 91%, 45% 100%, 40% 91%, 35% 100%, 30% 91%, 25% 100%, 20% 91%, 15% 100%, 10% 91%, 5% 100%, 0% 91%)',
        filter: hovered
          ? 'drop-shadow(0 26px 50px rgba(0,0,0,0.75))'
          : 'drop-shadow(0 16px 35px rgba(0,0,0,0.6))',
        opacity: reveal,
        zIndex: hovered ? 20 : 1,
        transform: `translateY(${(1 - reveal) * 34 + (hovered ? -8 : 0)}px) rotate(${hovered ? 0 : 1.5}deg) scale(${hovered ? 1.04 : 1})`,
        transition: 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), filter 0.45s ease',
        pointerEvents: reveal > 0.05 ? 'auto' : 'none',
        cursor: 'pointer',
        userSelect: 'none',
      }}
    >
      <span
        style={{
          display: 'block',
          fontFamily: MONO,
          fontSize: '10px',
          letterSpacing: '0.2em',
          color: 'rgba(24, 24, 27, 0.48)',
          marginBottom: '6px',
        }}
      >
        {reason.id}
      </span>

      <h3
        style={{
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 'clamp(16px, 1.3vw, 21px)',
          lineHeight: 1.15,
          letterSpacing: '-0.02em',
          color: '#18181b',
          margin: '0 0 12px 0',
        }}
      >
        {reason.title}
      </h3>

      {hovered ? (
        <p
          style={{
            fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
            fontSize: 'clamp(11.5px, 0.85vw, 13.5px)',
            lineHeight: 1.45,
            color: '#3f3f46',
            margin: 0,
          }}
        >
          {reason.body}
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
          {items.map(([left, right], rowIdx) => (
            <div
              key={left}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: MONO,
                fontSize: 'clamp(11px, 0.9vw, 13.5px)',
                fontWeight: 500,
              }}
            >
              <span>
                {left}{' '}
                <span
                  style={{
                    color: '#16a34a',
                    transition: `color 0.3s ease ${rowIdx * 80}ms`,
                  }}
                >
                  ✓
                </span>
              </span>
              <span>
                {right}{' '}
                <span
                  style={{
                    color: '#16a34a',
                    transition: `color 0.3s ease ${(rowIdx + 1) * 80}ms`,
                  }}
                >
                  ✓
                </span>
              </span>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

function AdmitTicketCard({
  reason,
  reveal,
  hovered,
  setHovered,
}: {
  reason: typeof REASONS[number];
  reveal: number;
  hovered: boolean;
  setHovered: (v: boolean) => void;
}) {
  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative',
        flex: '0 1 auto',
        width: 'clamp(250px, 23vw, 315px)',
        padding: 'clamp(18px, 2vw, 25px) clamp(22px, 2.2vw, 30px)',
        background: hovered
          ? 'linear-gradient(145deg, #3b82f6 0%, #1d4ed8 55%, #172554 100%)'
          : 'linear-gradient(145deg, #2563eb 0%, #1e40af 58%, #0f172a 100%)',
        color: '#f8fafc',
        borderRadius: '6px',
        border: '1px solid rgba(191, 219, 254, 0.38)',
        boxShadow: hovered
          ? '0 26px 58px rgba(37, 99, 235, 0.50), inset 0 2px 2px rgba(219, 234, 254, 0.55), inset 0 -3px 6px rgba(2, 6, 23, 0.72)'
          : '0 16px 38px rgba(0, 0, 0, 0.65), inset 0 1.5px 1px rgba(191, 219, 254, 0.42), inset 0 -2px 5px rgba(2, 6, 23, 0.65)',
        opacity: reveal,
        zIndex: hovered ? 20 : 1,
        transform: `translateY(${(1 - reveal) * 34 + (hovered ? -8 : 0)}px) rotate(${hovered ? 0 : -3}deg) scale(${hovered ? 1.04 : 1})`,
        transition: 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.45s ease, background 0.35s ease',
        pointerEvents: reveal > 0.05 ? 'auto' : 'none',
        cursor: 'pointer',
        userSelect: 'none',
        WebkitMaskImage:
          'radial-gradient(circle at 0% 50%, transparent 10px, black 10.5px), radial-gradient(circle at 100% 50%, transparent 10px, black 10.5px)',
        WebkitMaskComposite: 'destination-in',
        maskImage:
          'radial-gradient(circle at 0% 50%, transparent 10px, black 10.5px), radial-gradient(circle at 100% 50%, transparent 10px, black 10.5px)',
        maskComposite: 'intersect',
      }}
    >
      {/* Inner embossed hairline bevel border */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '6px',
          border: '1px solid rgba(191, 219, 254, 0.16)',
          borderRadius: '3px',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18), 0 1px 0 rgba(0,0,0,0.45)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'relative',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: MONO,
          fontSize: '10px',
          letterSpacing: '0.2em',
          fontWeight: 700,
          color: '#bfdbfe',
          textShadow: '0 -1px 0 rgba(15, 23, 42, 0.65), 0 1px 0 rgba(191, 219, 254, 0.25)',
          marginBottom: '8px',
        }}
      >
        <span>ALL ACCESS</span>
        <span>{reason.id}</span>
      </div>

      <div
        style={{
          borderTop: '1.5px dashed rgba(191, 219, 254, 0.35)',
          boxShadow: '0 1px 0 rgba(2, 6, 23, 0.5)',
          marginBottom: '10px',
        }}
      />

      <h3
        style={{
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 'clamp(16px, 1.3vw, 21px)',
          lineHeight: 1.15,
          letterSpacing: '-0.02em',
          color: '#ffffff',
          textShadow: '0 2px 4px rgba(2, 6, 23, 0.65), 0 -1px 0 rgba(191, 219, 254, 0.25)',
          margin: '0 0 6px 0',
        }}
      >
        {reason.title}
      </h3>

      <p
        style={{
          fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
          fontSize: 'clamp(11.5px, 0.85vw, 13.5px)',
          lineHeight: 1.45,
          color: 'rgba(224, 242, 254, 0.9)',
          margin: 0,
          fontWeight: 500,
          textShadow: '0 1px 2px rgba(2, 6, 23, 0.5)',
        }}
      >
        {hovered ? reason.body : 'Design · Tech · Film · Growth'}
      </p>
    </article>
  );
}

/* ─── Polaroid Photograph Print (Compact Rectangular Landscape Hierarchy) ─ */
function PolaroidPrintCard({
  reason,
  reveal,
  hovered,
  setHovered,
}: {
  reason: typeof REASONS[number];
  reveal: number;
  hovered: boolean;
  setHovered: (v: boolean) => void;
}) {
  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative',
        flex: '0 1 auto',
        width: 'clamp(192px, 16.5vw, 238px)',
        padding: '9px 9px 12px',
        background: '#f5f4f0',
        color: '#141416',
        borderRadius: '2px',
        boxShadow: hovered
          ? '0 28px 60px rgba(0,0,0,0.78), 0 4px 12px rgba(0,0,0,0.4)'
          : '0 18px 40px rgba(0,0,0,0.6)',
        opacity: reveal,
        zIndex: hovered ? 20 : 1,
        transform: `translateY(${(1 - reveal) * 34 + (hovered ? -8 : 0)}px) rotate(${hovered ? 0 : 2.8}deg) scale(${hovered ? 1.05 : 1})`,
        transition: 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.45s ease',
        pointerEvents: reveal > 0.05 ? 'auto' : 'none',
        cursor: 'pointer',
        userSelect: 'none',
      }}
    >
      {/* Landscape Rectangular Blue-to-Cyan Conic Ray Print with Red Sun */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '1.78 / 1',
          background:
            'conic-gradient(from 32deg at 64% 38%, #70f3ff 0deg, #0a58ff 55deg, #0033d9 155deg, #2b86ff 270deg, #70f3ff 360deg)',
          overflow: 'hidden',
          marginBottom: '9px',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '16%',
            bottom: '16%',
            width: '24%',
            aspectRatio: '1 / 1',
            borderRadius: '50%',
            background: '#ff2b45',
            boxShadow: '0 0 18px rgba(255, 43, 69, 0.4)',
            transform: hovered ? 'scale(1.08) translate(4%, -4%)' : 'scale(1)',
            transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      </div>

      <div
        style={{
          fontFamily: SERIF,
          fontStyle: 'italic',
          fontSize: 'clamp(12.5px, 0.95vw, 15px)',
          color: '#18181b',
          lineHeight: 1.15,
          marginBottom: '3px',
        }}
      >
        {reason.title}
      </div>

      <p
        style={{
          fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
          fontSize: '10.5px',
          lineHeight: 1.35,
          color: '#3f3f46',
          margin: 0,
        }}
      >
        {reason.body}
      </p>
    </article>
  );
}

/* ─── Card Wrapper (Positioned individually around the scene) ──────── */
function ReasonCard({
  reason,
  reveal,
  compact = false,
}: {
  reason: typeof REASONS[number];
  reveal: number;
  compact?: boolean;
}) {
  const [hovered, setHovered] = useState(false);

  if (compact) {
    return (
      <div
        onClick={() => setHovered((h) => !h)}
        style={{
          opacity: reveal,
          transform: `translateY(${(1 - reveal) * 16}px)`,
          transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease',
          background: reason.artifact === 'ticket' ? 'linear-gradient(145deg, #2563eb 0%, #1e40af 100%)' : '#f5f0e3',
          color: reason.artifact === 'ticket' ? '#ffffff' : '#141416',
          borderRadius: '10px',
          padding: '10px 12px',
          border: reason.artifact === 'ticket' ? '1px solid rgba(191,219,254,0.4)' : '1px solid rgba(0,0,0,0.08)',
          boxShadow: '0 12px 28px rgba(0,0,0,0.55)',
          cursor: 'pointer',
          pointerEvents: reveal > 0.05 ? 'auto' : 'none',
        }}
      >
        <div style={{ fontFamily: MONO, fontSize: '9px', letterSpacing: '0.16em', opacity: 0.65, marginBottom: '2px' }}>
          {reason.id}
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: '12.5px', lineHeight: 1.15, marginBottom: '4px' }}>
          {reason.title}
        </div>
        <div style={{ fontFamily: '"Helvetica Neue", sans-serif', fontSize: '10.5px', lineHeight: 1.35, opacity: 0.85 }}>
          {reason.body}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'absolute',
        ...reason.pos,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: hovered ? 30 : 6,
      }}
    >
      {reason.artifact === 'sticky' && <StickyNoteCard reason={reason} reveal={reveal} hovered={hovered} setHovered={setHovered} />}
      {reason.artifact === 'polaroid' && <PolaroidPrintCard reason={reason} reveal={reveal} hovered={hovered} setHovered={setHovered} />}
      {reason.artifact === 'receipt' && <TornReceiptCard reason={reason} reveal={reveal} hovered={hovered} setHovered={setHovered} />}
      {reason.artifact === 'ticket' && <AdmitTicketCard reason={reason} reveal={reveal} hovered={hovered} setHovered={setHovered} />}
    </div>
  );
}

/* ─── Section ───────────────────────────────────────────────────────── */
export interface WhyChooseUsPageProps {
  /** 0 → 1 from Home's scroll timeline. Omitted (standalone route) renders
   *  the section fully revealed. */
  scrollProgress?: number;
}

export function WhyChooseUsPage({ scrollProgress }: WhyChooseUsPageProps = {}) {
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
            filter: `blur(${plateBlur.toFixed(2)}px)`,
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
              marginTop: 'clamp(10px, 1.2vw, 20px)',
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

      {/* Cards — floating individually on desktop, crisp 2x2 grid on mobile */}
      <motion.div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 5,
          pointerEvents: 'none',
          x: isMobile ? 0 : cardX,
          scale: cardsScale,
          transformOrigin: '50% 50%',
          ...(isMobile
            ? {
                top: 'auto',
                bottom: '3.6rem',
                left: '0.9rem',
                right: '0.9rem',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px',
                alignItems: 'stretch',
              }
            : {}),
        }}
      >
        {REASONS.map((reason, i) => (
          <ReasonCard
            key={reason.id}
            reason={reason}
            reveal={phase(p, 0.24 + i * 0.1, 0.4 + i * 0.1)}
            compact={isMobile}
          />
        ))}
      </motion.div>

      {/* Speedometer in crisp white font on the bottom-left */}
      <div
        style={{
          position: 'absolute',
          bottom: isMobile ? '1rem' : 'clamp(20px, 3.2vh, 34px)',
          left: isMobile ? '1rem' : '2.5rem',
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

export default WhyChooseUsPage;
