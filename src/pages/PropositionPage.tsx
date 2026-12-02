import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { setCursor } from '../components/CustomCursor';
import { jumpToScene } from './RemainingSections';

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
}

const TIERS: TierItem[] = [
  {
    step: '01',
    category: 'Sprint',
    headline: '01 · Sprint',
    tagline: '(Project)',
    description:
      'Fixed scope, hard deadline. A launch-ready brand, site, film or campaign.',
    bullets: [
      'Brand identity or refresh',
      'Website or landing funnel',
      'Launch film + cutdowns',
      'Handover system',
    ],
    bestFor: '4–8 weeks',
    cta: 'Start a sprint →',
    isFeatured: false,
  },
  {
    step: '02',
    category: 'Engine',
    badge: 'Most chosen',
    headline: '02 · Engine',
    tagline: '(Retainer)',
    description:
      'Always-on content, social and performance. Monthly output, weekly numbers.',
    bullets: [
      'Content & social calendar',
      'Scripting & production',
      'Performance creative',
      'Monthly growth report',
    ],
    bestFor: 'Monthly · 3-month min',
    cta: 'Start the engine →',
    isFeatured: true,
  },
  {
    step: '03',
    category: 'Partner',
    headline: '03 · Partner',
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
    cta: 'Talk partnership →',
    isFeatured: false,
  },
];

export function PropositionPage({ scrollProgress = 0 }: PropositionPageProps) {
  const [mounted, setMounted] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const sectionOpacity = scrollProgress < 0.10 ? scrollProgress / 0.10 : 1;
  const headlineProgress = Math.min(1, Math.max(0, (scrollProgress - 0.04) / 0.12));

  const getCardProgress = (i: number) => {
    const start = 0.08 + i * 0.08;
    const end = start + 0.16;
    return Math.min(1, Math.max(0, (scrollProgress - start) / (end - start)));
  };

  if (!mounted) return null;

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

      {/* Subtle Cyan Ambient Depth Halo Behind Blue Typography */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '36%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '78vw',
          maxWidth: '1100px',
          height: '380px',
          borderRadius: '50%',
          background:
            'radial-gradient(ellipse at center, rgba(56, 189, 248, 0.14) 0%, rgba(14, 165, 233, 0.05) 45%, transparent 75%)',
          filter: 'blur(52px)',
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
                fontFamily: '"Apple Garamond", "Space Grotesk", serif',
                fontWeight: 500,
                fontSize: 'clamp(2.5rem, 5vw, 4.7rem)',
                letterSpacing: '-0.025em',
                lineHeight: 1.08,
                paddingBottom: '0.1em',
                color: '#f8fafc',
                margin: 0,
                clipPath: `inset(-15% ${(1 - headlineProgress) * 100}% -25% -5%)`,
                textShadow: '0 4px 30px rgba(0, 0, 0, 0.65)',
              }}
            >
              Three ways to
              <span style={{ color: '#38bdf8', textShadow: '0 0 36px rgba(56, 189, 248, 0.45)' }}> work with us.</span>
            </h2>
          </div>

          <p
            style={{
              fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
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
              fontFamily: '"Space Grotesk", "Helvetica Neue", sans-serif',
              fontWeight: 800,
              fontSize: 'clamp(4.4rem, 11vw, 9.8rem)',
              lineHeight: 0.9,
              letterSpacing: '-0.04em',
              whiteSpace: 'nowrap',
              background: 'linear-gradient(180deg, rgba(103, 232, 249, 0.34) 0%, rgba(56, 189, 248, 0.14) 52%, rgba(14, 165, 233, 0.02) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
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
              const isHovered = hoveredIdx === i;
              const isLit = tier.isFeatured || isHovered;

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
                    role="button"
                    tabIndex={0}
                    onClick={() => jumpToScene(0.56)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        jumpToScene(0.56);
                      }
                    }}
                    onMouseEnter={() => {
                      setHoveredIdx(i);
                      setCursor('hover');
                    }}
                    onMouseLeave={() => {
                      setHoveredIdx(null);
                      setCursor('explore');
                    }}
                    style={{
                      position: 'relative',
                      width: '100%',
                      borderRadius: '22px',
                      contain: 'paint',
                      transform: isHovered ? 'translate3d(0, -10px, 0) scale(1.015)' : 'translate3d(0, 0, 0) scale(1)',
                      transition: 'transform 0.28s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.25s ease, box-shadow 0.28s ease, background 0.28s ease',
                      border: isHovered
                        ? '1.5px solid rgba(103, 232, 249, 0.85)'
                        : isLit
                          ? '1.5px solid rgba(56, 189, 248, 0.56)'
                          : '1px solid rgba(255, 255, 255, 0.18)',
                      // Avoid browser sibling backdrop-filter darkening bug by using consistent translucent frost gradients
                      background: isHovered
                        ? 'linear-gradient(165deg, rgba(16, 32, 58, 0.56) 0%, rgba(8, 14, 26, 0.72) 55%, rgba(12, 26, 48, 0.68) 100%)'
                        : isLit
                          ? 'linear-gradient(165deg, rgba(14, 24, 44, 0.48) 0%, rgba(7, 11, 22, 0.66) 55%, rgba(8, 18, 36, 0.62) 100%)'
                          : 'linear-gradient(165deg, rgba(14, 18, 28, 0.42) 0%, rgba(8, 10, 18, 0.64) 100%)',
                      padding: 'clamp(1.35rem, 2.2vh, 2rem) clamp(1.2rem, 1.75vw, 1.9rem)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 'clamp(0.75rem, 1.3vh, 1.1rem)',
                      boxShadow: isHovered
                        ? '0 28px 72px rgba(0, 0, 0, 0.72), 0 0 46px rgba(56, 189, 248, 0.30), inset 0 1.5px 1px rgba(186, 230, 253, 0.55), inset 0 -1px 22px rgba(56, 189, 248, 0.16)'
                        : isLit
                          ? '0 24px 65px rgba(0, 0, 0, 0.60), 0 0 36px rgba(56, 189, 248, 0.20), inset 0 1.5px 1px rgba(186, 230, 253, 0.45)'
                          : '0 20px 50px rgba(0, 0, 0, 0.48), inset 0 1px 1px rgba(255, 255, 255, 0.22)',
                      cursor: 'pointer',
                      overflow: 'hidden',
                    }}
                  >
                    {/* Subtle Glass Sheen Highlight (static paint layer inside card) */}
                    <div
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: isHovered
                          ? 'radial-gradient(ellipse at 50% 0%, rgba(103, 232, 249, 0.16) 0%, transparent 60%)'
                          : 'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, transparent 45%)',
                        pointerEvents: 'none',
                      }}
                    />

                    {/* Header Row */}
                    <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: '22px' }}>
                      <span
                        style={{
                          fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
                          fontSize: '12.5px',
                          fontWeight: 500,
                          color: isLit ? '#7dd3fc' : 'rgba(241, 245, 249, 0.80)',
                          letterSpacing: '0.01em',
                        }}
                      >
                        {tier.category}
                      </span>
                      {tier.badge && (
                        <span
                          style={{
                            fontFamily: 'Space Mono, monospace',
                            fontSize: '9px',
                            fontWeight: 700,
                            letterSpacing: '0.12em',
                            color: '#031525',
                            background: 'linear-gradient(90deg, #67e8f9, #38bdf8)',
                            padding: '3px 10px',
                            borderRadius: '999px',
                            boxShadow: '0 2px 12px rgba(56, 189, 248, 0.4)',
                          }}
                        >
                          {tier.badge}
                        </span>
                      )}
                    </div>

                    {/* Title, Tagline & Description */}
                    <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      <h3
                        style={{
                          fontFamily: 'Gazpacho, "Space Grotesk", sans-serif',
                          fontWeight: 800,
                          fontSize: 'clamp(24px, 2vw, 31px)',
                          letterSpacing: '-0.025em',
                          color: isLit ? '#38bdf8' : '#f8fafc',
                          margin: 0,
                          lineHeight: 1.12,
                          transition: 'color 0.25s ease',
                        }}
                      >
                        {tier.headline}
                      </h3>
                      <div
                        style={{
                          fontFamily: '"Apple Garamond", "EB Garamond", Georgia, serif',
                          fontStyle: 'italic',
                          fontSize: '14px',
                          color: isLit ? '#bae6fd' : 'rgba(226, 232, 240, 0.85)',
                          letterSpacing: '0.01em',
                        }}
                      >
                        {tier.tagline}
                      </div>
                      <p
                        style={{
                          fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
                          fontSize: '12.5px',
                          lineHeight: 1.5,
                          color: 'rgba(226, 232, 240, 0.78)',
                          margin: '4px 0 0 0',
                        }}
                      >
                        {tier.description}
                      </p>
                    </div>

                    {/* Divider */}
                    <div
                      style={{
                        position: 'relative',
                        zIndex: 2,
                        height: '1px',
                        background: isLit
                          ? 'linear-gradient(90deg, transparent, rgba(56,189,248,0.38) 25%, rgba(56,189,248,0.38) 75%, transparent)'
                          : 'linear-gradient(90deg, transparent, rgba(255,255,255,0.16) 20%, rgba(255,255,255,0.16) 80%, transparent)',
                      }}
                    />

                    {/* Feature List */}
                    <ul
                      style={{
                        position: 'relative',
                        zIndex: 2,
                        listStyle: 'none',
                        margin: 0,
                        padding: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 'clamp(0.45rem, 0.75vh, 0.65rem)',
                      }}
                    >
                      {tier.bullets.map((b) => (
                        <li
                          key={b}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
                            fontSize: 'clamp(12px, 0.92vw, 13.5px)',
                            color: 'rgba(241, 245, 249, 0.94)',
                            lineHeight: 1.4,
                          }}
                        >
                          <span
                            style={{
                              width: '18px',
                              height: '18px',
                              borderRadius: '50%',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                              background: isLit ? 'rgba(56, 189, 248, 0.18)' : 'rgba(255, 255, 255, 0.09)',
                              border: isLit ? '1px solid rgba(56, 189, 248, 0.48)' : '1px solid rgba(255, 255, 255, 0.18)',
                            }}
                          >
                            <Check size={11} strokeWidth={2.4} color={isLit ? '#38bdf8' : '#e2e8f0'} />
                          </span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Cadence Strip */}
                    <div
                      style={{
                        position: 'relative',
                        zIndex: 2,
                        background: isLit ? 'rgba(56, 189, 248, 0.08)' : 'rgba(255, 255, 255, 0.05)',
                        border: isLit ? '1px solid rgba(56, 189, 248, 0.28)' : '1px solid rgba(255, 255, 255, 0.12)',
                        borderRadius: '10px',
                        padding: '8px clamp(10px, 2vw, 14px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
                          fontSize: 'clamp(9px, 2.3vw, 10px)',
                          letterSpacing: '0.08em',
                          color: isLit ? '#7dd3fc' : 'rgba(226, 232, 240, 0.56)',
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          flexShrink: 0,
                        }}
                      >
                        CADENCE
                      </span>
                      <span
                        style={{
                          fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
                          fontSize: 'clamp(10px, 2.7vw, 11.5px)',
                          color: '#f8fafc',
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {tier.bestFor}
                      </span>
                    </div>

                    {/* Action CTA Button — Start the engine features blue gradient pill */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        jumpToScene(0.56);
                      }}
                      style={{
                        position: 'relative',
                        zIndex: 2,
                        fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
                        fontSize: '12.5px',
                        letterSpacing: '0.01em',
                        fontWeight: 600,
                        color: tier.isFeatured ? '#ffffff' : '#06080f',
                        background: tier.isFeatured
                          ? 'linear-gradient(135deg, #38bdf8 0%, #0284c7 52%, #1d4ed8 100%)'
                          : isHovered
                            ? '#ffffff'
                            : '#f1f5f9',
                        border: tier.isFeatured
                          ? '1px solid rgba(125, 211, 252, 0.65)'
                          : isHovered
                            ? '1px solid #ffffff'
                            : '1px solid rgba(255, 255, 255, 0.85)',
                        padding: '11px 18px',
                        borderRadius: '999px',
                        cursor: 'pointer',
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        boxShadow: tier.isFeatured
                          ? '0 8px 26px rgba(14, 165, 233, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.45)'
                          : isHovered
                            ? '0 10px 26px rgba(255, 255, 255, 0.24)'
                            : '0 6px 18px rgba(0, 0, 0, 0.35)',
                        transition: 'background 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease',
                      }}
                    >
                      {tier.cta}
                    </button>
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
            fontFamily: '"Apple Garamond", "EB Garamond", Georgia, serif',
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
          <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#38bdf8', boxShadow: '0 0 10px #38bdf8' }} />
          All engagements begin with a free 30-minute brand audit
          <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#38bdf8', boxShadow: '0 0 10px #38bdf8' }} />
        </div>
      </div>
    </div>
  );
}
