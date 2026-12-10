import { Check } from 'lucide-react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { KineticText } from '../components/KineticText';
import { openBooking } from '../lib/booking';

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
    category: 'Project',
    headline: 'Creative Breakthrough',
    tagline: 'One brief. One team. One outcome.',
    description: 'A launch, a website, a rebrand, a campaign or a shoot, on a fixed scope.',
    bullets: [
      'Fixed scope and agreed timeline',
      'Milestone-based delivery',
      'Direct access to your creative lead',
      'Full IP transfer on completion',
    ],
    bestFor: 'Launches and rebrands',
    cta: 'Book a Working Session',
    isFeatured: false,
    tone: '#cbd5e1',
  },
  {
    step: '02',
    category: 'Monthly',
    headline: 'Studio Membership',
    tagline: 'Your studio, every month.',
    description: 'A team that already knows your brand, on a monthly scope that flexes with your plan.',
    bullets: [
      'A dedicated creative team',
      'Strategic oversight included',
      'Priority turnaround',
      'Quarterly strategy review',
    ],
    bestFor: 'Ongoing brand building',
    cta: 'Book a Working Session',
    isFeatured: true,
    tone: '#7dd3fc',
  },
  {
    step: '03',
    category: 'Embedded',
    headline: 'Creative Residency',
    tagline: 'VRYKS inside your company.',
    description: 'Dedicated people for strategy, creative, content and technology, working to your annual plan.',
    bullets: [
      'Executive-level involvement',
      'A team embedded in yours',
      'An annual roadmap',
      'A custom reporting cadence',
    ],
    bestFor: 'Long-term partnerships',
    cta: 'Book a Working Session',
    isFeatured: false,
    tone: '#a5b4fc',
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

const CARD_STAMPS = [0.2, 0.28, 0.36] as const;

export function PropositionScene({ scrollProgress = 0 }: PropositionPageProps) {
  const sectionOpacity = scrollProgress < 0.10 ? scrollProgress / 0.10 : 1;
  const headlineShown = scrollProgress >= 0.14;
  const auditShown = scrollProgress >= 0.44;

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
      {/* A curve of blue light behind the glass, so the cards have something to refract. */}
      <img
        src="/pricing-bg.webp"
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
          filter: 'blur(12px)',
          transform: 'scale(1.06)',
          opacity: 0.45,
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
            'radial-gradient(ellipse at 50% 50%, rgba(0, 0, 0, 0.25) 30%, rgba(0, 0, 0, 0.72) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* LAYER 4: CONTENT WRAPPER */}
      <div
        className="prop-wrap"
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
              <KineticText by="char" progress={headlineShown ? 1 : 0} parts={[{ text: 'Three ways to ' }, { text: 'work with us.', style: { fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 400 } }]} />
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
              opacity: headlineShown ? 1 : 0,
              transform: `translateY(${headlineShown ? 0 : 14}px)`,
              transition: 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1) 180ms, transform 0.72s cubic-bezier(0.16, 1, 0.3, 1) 180ms',
            }}
          >
            A logo refresh and a launch across three markets are different jobs. After the Working Session, you get a written scope and price before anything starts.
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
              opacity: headlineShown ? 1 : 0,
              transition: 'opacity 0.75s ease 220ms',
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
              const cardShown = scrollProgress >= CARD_STAMPS[i];

              return (
                <div
                  key={tier.headline}
                  style={{
                    opacity: cardShown ? 1 : 0,
                    transform: `translateY(${cardShown ? 0 : 28}px)`,
                    transition: 'opacity 0.68s cubic-bezier(0.16, 1, 0.3, 1), transform 0.78s cubic-bezier(0.16, 1, 0.3, 1)',
                    display: 'flex',
                  }}
                >
                  <div
                    className="prop-card"
                    data-featured={tier.isFeatured || undefined}
                    style={{ ['--tone' as string]: tier.tone }}
                    role="button"
                    tabIndex={0}
                    onClick={() => openBooking({ interest: tier.headline })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openBooking({ interest: tier.headline });
                      }
                    }}
                    onPointerMove={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
                      e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
                    }}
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
                      <span className="prop-card__cadence-k">Best for</span>
                      <span className="prop-card__cadence-v">{tier.bestFor}</span>
                    </div>

                    <Cta label={tier.cta} onClick={() => openBooking({ interest: tier.headline })} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Audit Note */}
        <div
          style={{
            opacity: auditShown ? 1 : 0,
            transform: `translateY(${auditShown ? 0 : 10}px)`,
            transition: 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
            fontFamily: 'var(--font-sans)',
            fontStyle: 'normal',
            fontSize: 'clamp(13px, 1.02vw, 15px)',
            letterSpacing: '0.01em',
            color: 'rgba(226, 232, 240, 0.78)',
            textAlign: 'center',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          We don’t do price wars. We compete on outcome.
        </div>
      </div>
    </div>
  );
}
