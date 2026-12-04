import { Check } from 'lucide-react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { setCursor } from '../components/CustomCursor';
import { jumpToScene } from '../experience/stage';
import { KineticText } from '../components/KineticText';

interface PropositionPageProps {
  scrollProgress?: number;
}

interface TierItem {
  step: string;
  category: string;
  badge?: string;
  headline: string;
  tagline: string;
  description: string;
  bullets: string[];
  bestFor: string;
  cta: string;
  isFeatured: boolean;
  /** The tier's colour: its lit accents and its CTA fill. */
  tone: string;
}

const TIERS: TierItem[] = [
  {
    step: '01',
    category: 'Sprint',
    headline: '01 Sprint',
    tagline: '(Project)',
    description:
      'Fixed scope, hard deadline. A launch-ready brand, site, film or campaign.',
    bullets: [
      'Brand identity or refresh',
      'Website or landing funnel',
      'Launch film + cutdowns',
      'Handover system',
    ],
    bestFor: '4 to 8 weeks',
    cta: 'Start a sprint',
    isFeatured: false,
    tone: '#ffb38a',
  },
  {
    step: '02',
    category: 'Engine',
    headline: '02 Engine',
    tagline: '(Retainer)',
    description:
      'Always-on content, social and performance. Monthly output, weekly numbers.',
    bullets: [
      'Content & social calendar',
      'Scripting & production',
      'Performance creative',
      'Monthly growth report',
    ],
    bestFor: 'Monthly, 3-month minimum',
    cta: 'Start the engine',
    isFeatured: true,
    tone: '#ffe066',
  },
  {
    step: '03',
    category: 'Partner',
    headline: '03 Partner',
    tagline: '(Embedded)',
    description:
      'A founder-led crew inside your team: fractional CMO, creative director and tech lead.',
    bullets: [
      'Fractional CMO + CD',
      'Quarterly brand roadmap',
      'Priority production slots',
      'Board-ready reporting',
    ],
    bestFor: 'Quarterly',
    cta: 'Talk partnership',
    isFeatured: false,
    tone: '#9cc9ff',
  },
];

/**
 * A CTA with weight: it leans toward the pointer on a spring, ink floods in
 * from wherever the pointer entered and drains toward wherever it left, and
 * the label rolls over to a fresh copy. A press squashes it and lets it go.
 */
function Cta({ label, onClick }: { label: string; onClick: () => void }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const spring = { stiffness: 320, damping: 18, mass: 0.5 };
  const sx = useSpring(x, spring);
  const sy = useSpring(y, spring);
  const origin = (e: React.PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--fx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--fy', `${e.clientY - r.top}px`);
    return r;
  };
  return (
    <motion.button
      type="button"
      className="prop-card__cta"
      style={{ x: sx, y: sy }}
      whileTap={{ scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 520, damping: 22 }}
      onPointerEnter={origin}
      onPointerMove={(e) => {
        const r = origin(e);
        x.set((e.clientX - (r.left + r.width / 2)) * 0.12);
        y.set((e.clientY - (r.top + r.height / 2)) * 0.3);
      }}
      onPointerLeave={(e) => {
        origin(e);
        x.set(0);
        y.set(0);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <span className="prop-card__cta-label">
        <span>{label}</span>
        <span aria-hidden="true">{label}</span>
      </span>
    </motion.button>
  );
}

export function PropositionScene({ scrollProgress = 0 }: PropositionPageProps) {
  const sectionOpacity = scrollProgress < 0.10 ? scrollProgress / 0.10 : 1;
  const headlineProgress = Math.min(1, Math.max(0, (scrollProgress - 0.04) / 0.12));

  const getCardProgress = (i: number) => {
    const start = 0.08 + i * 0.08;
    const end = start + 0.16;
    return Math.min(1, Math.max(0, (scrollProgress - start) / (end - start)));
  };

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#000000',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        overflowX: 'hidden',
        overflowY: 'hidden',
        opacity: sectionOpacity,
      }}
    >
      {/* Full-bleed Work With Us Background (/three-models.webp) darkened for crisp cyan contrast */}
      <img
        src="/three-models.webp"
        alt=""
        aria-hidden="true"
        decoding="async"
        loading="lazy"
        draggable={false}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center',
          opacity: 0.44,
          filter: 'brightness(0.68) contrast(1.1) saturate(1.08)',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(8, 22, 42, 0.28) 0%, rgba(0, 0, 0, 0.78) 72%, rgba(0, 0, 0, 0.94) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* LAYER 4: CONTENT WRAPPER */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          maxWidth: '1220px',
          padding: 'clamp(4rem, 6.8vh, 5rem) clamp(1.2rem, 3vw, 2.8rem) clamp(1.2rem, 3vh, 2rem)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'clamp(1rem, 2vh, 1.8rem)',
          alignItems: 'center',
        }}
      >
        {/* Header Block with Cyan-Blue Highlights */}
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.6rem', maxWidth: '820px', position: 'relative', zIndex: 3 }}>
          <div style={{ overflow: 'visible', padding: '0.08em 0.1em 0.18em 0.1em' }}>
            <h2
              style={{
                fontFamily: 'var(--font-sans)',
                fontWeight: 500,
                fontSize: 'clamp(2.4rem, 4.8vw, 4.6rem)',
                letterSpacing: '-0.045em',
                lineHeight: 1.02,
                color: '#f5f5f0',
                margin: 0,
              }}
            >
              <KineticText by="char" progress={headlineProgress} parts={[{ text: 'Three ways to ' }, { text: 'work with us.', style: { fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 400 } }]} />
            </h2>
          </div>

          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: 'clamp(13px, 1.02vw, 15px)',
              color: 'rgba(226, 232, 240, 0.78)',
              lineHeight: 1.5,
              margin: 0,
              maxWidth: '640px',
              alignSelf: 'center',
              opacity: headlineProgress,
              transform: `translateY(${(1 - headlineProgress) * 14}px)`,
            }}
          >
            Pick a gear. Switch anytime. Every model gets the founder, the full studio and the same obsession.
          </p>
        </div>

        {/* Cards Stage with Ghosted Cyan Display Type Behind Cards */}
        <div style={{ position: 'relative', width: '100%' }}>
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: '-42px',
              left: '50%',
              transform: 'translateX(-50%)',
              fontFamily: 'var(--font-sans)',
              fontWeight: 800,
              fontSize: 'clamp(4.4rem, 11vw, 9.8rem)',
              lineHeight: 0.9,
              letterSpacing: '-0.04em',
              whiteSpace: 'nowrap',
              color: 'rgba(245, 245, 240, 0.045)',
              pointerEvents: 'none',
              userSelect: 'none',
              zIndex: 0,
              opacity: headlineProgress,
            }}
          >
            Work With Us
          </div>

          {/* Three Translucent Frost-Glass Cards (Zero sibling backdrop-filter repaint bug + crisp hover state + responsive mobile grid) */}
          <div
            className="vryks-prop-grid"
            style={{
              position: 'relative',
              zIndex: 2,
            }}
          >
            {TIERS.map((tier, i) => {
              const cp = getCardProgress(i);

              return (
                <div
                  key={tier.headline}
                  style={{
                    opacity: cp,
                    transform: `translateY(${(1 - cp) * 28}px)`,
                    display: 'flex',
                  }}
                >
                  <div
                    className="prop-card"
                    data-featured={tier.isFeatured || undefined}
                    style={{ ['--tone' as string]: tier.tone }}
                    role="button"
                    tabIndex={0}
                    onClick={() => jumpToScene(0.56)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        jumpToScene(0.56);
                      }
                    }}
                    onPointerMove={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
                      e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
                    }}
                    onMouseEnter={() => setCursor('hover')}
                    onMouseLeave={() => setCursor('explore')}
                  >
                    <div className="prop-card__wash" aria-hidden="true" />

                    <div className="prop-card__head">
                      <span className="prop-card__category">{tier.category}</span>
                    </div>

                    <div className="prop-card__copy">
                      <h3 className="prop-card__title">{tier.headline}</h3>
                      <div className="prop-card__tagline">{tier.tagline}</div>
                      <p className="prop-card__desc">{tier.description}</p>
                    </div>

                    <div className="prop-card__rule" />

                    <ul className="prop-card__list">
                      {tier.bullets.map((b, j) => (
                        <li key={b} className="prop-card__item" style={{ ['--i' as string]: j }}>
                          <span className="prop-card__tick">
                            <Check size={11} strokeWidth={2.4} />
                          </span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="prop-card__cadence">
                      <span className="prop-card__cadence-k">Cadence</span>
                      <span className="prop-card__cadence-v">{tier.bestFor}</span>
                    </div>

                    <Cta label={tier.cta} onClick={() => jumpToScene(0.56)} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Audit Note */}
        <div
          style={{
            opacity: Math.min(1, Math.max(0, (scrollProgress - 0.35) / 0.14)),
            fontFamily: 'var(--font-serif)',
            fontStyle: 'italic',
            fontSize: '14px',
            letterSpacing: '0.04em',
            color: 'rgba(226, 232, 240, 0.86)',
            textAlign: 'center',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          All engagements begin with a free 30-minute brand audit
        </div>
      </div>
    </div>
  );
}
