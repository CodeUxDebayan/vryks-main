import React, { useEffect, useState } from 'react';
import SpecularButton from '../components/SpecularButton';
import { clamp01, phase } from '../lib/math';
import { MONO_FONT } from '../lib/fonts';
import { STUDIO } from '../data/studio';
import { jumpToScene } from '../experience/stage';

/* ═══════════════════════════════════════════════════════════════════════
   13 — CONTACT (100VH DARK-MODE BENTO FOOTER · GREY-WHITE-BLUE FRACTAL GLASS · IMGS 4-6)
   ═══════════════════════════════════════════════════════════════════════ */
const CITIES = [
  { name: 'Kolkata', tz: 'Asia/Kolkata' },
  { name: 'Dubai', tz: 'Asia/Dubai' },
  { name: 'London', tz: 'Europe/London' },
  { name: 'New York', tz: 'America/New_York' },
];

/** Each letter of the giant wordmark rises from below the clip in turn, tilting as it comes. */
const WORDMARK_LETTERS = 5;
const letterRise = (p: number, i: number) => {
  const t = Math.min(1, Math.max(0, (p - i * 0.1) / 0.5));
  return t >= 1 ? 1 : 1 - 2 ** (-10 * t);
};
/** SVG dy is relative per glyph, so turn absolute offsets into steps. */
function wordmarkDy(p: number) {
  const offsets = Array.from({ length: WORDMARK_LETTERS }, (_, i) => (1 - letterRise(p, i)) * 280);
  return offsets.map((o, i) => (o - (i ? offsets[i - 1] : 0)).toFixed(1)).join(' ');
}
function wordmarkRotate(p: number) {
  return Array.from({ length: WORDMARK_LETTERS }, (_, i) => ((1 - letterRise(p, i)) * 14).toFixed(1)).join(' ');
}

function VryksLogoMark({ hovered }: { hovered: boolean }) {
  return (
    <div
      style={{
        position: 'relative',
        width: '34px',
        height: '34px',
        borderRadius: '10px',
        overflow: 'hidden',
        flexShrink: 0,
        background: '#050508',
        border: hovered ? '1px solid rgba(255,255,255,0.42)' : '1px solid rgba(255,255,255,0.16)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: hovered ? '0 0 22px rgba(139, 92, 246, 0.55)' : '0 4px 14px rgba(0,0,0,0.55)',
        transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
      }}
    >
      {/* Lime bottom-left -> Violet bottom-right glow (Img 6) rotating smoothly on hover */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-50%',
          background: hovered
            ? 'conic-gradient(from 0deg, #c4f82a 0deg, #38bdf8 120deg, #8b5cf6 240deg, #c4f82a 360deg)'
            : 'radial-gradient(circle at 15% 88%, rgba(196, 248, 42, 0.72) 0%, transparent 56%), radial-gradient(circle at 86% 84%, rgba(124, 58, 237, 0.85) 0%, transparent 60%)',
          animation: hovered ? 'vryks-prism-rotate 2.6s linear infinite' : undefined,
          opacity: hovered ? 0.92 : 0.78,
          transition: 'opacity 0.25s ease',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '1.5px',
          borderRadius: '8.5px',
          background:
            'radial-gradient(circle at 12% 90%, rgba(196, 248, 42, 0.42) 0%, transparent 52%), radial-gradient(circle at 88% 85%, rgba(124, 58, 237, 0.52) 0%, rgba(5, 6, 12, 0.92) 68%)',
        }}
      />
      {/* Crisp Custom Angular V Logo Icon (Img 6 geometry) */}
      <svg
        width="18"
        height="18"
        viewBox="0 0 100 100"
        fill="none"
        style={{ position: 'relative', zIndex: 2 }}
      >
        <defs>
          <linearGradient id="vryksMarkFill" x1="15%" y1="15%" x2="85%" y2="85%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor={hovered ? '#c4f82a' : '#d8b4fe'} />
          </linearGradient>
        </defs>
        <path
          d="M14 20 L48 20 L40 31 L31 31 L48 66 L50 86 Z"
          fill="url(#vryksMarkFill)"
        />
        <path
          d="M52 50 L85 18 L54 78 L45 43 L56 43 L57 54 Z"
          fill="url(#vryksMarkFill)"
        />
      </svg>
    </div>
  );
}

export function ContactFooterScene({ scrollProgress = 1 }: { scrollProgress?: number }) {
  const [now, setNow] = useState(() => new Date());
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);
  const [markHovered, setMarkHovered] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(id);
  }, []);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    // No mailing-list backend yet: hand the sign-up to the studio inbox.
    window.location.href = `mailto:${STUDIO.email}?subject=${encodeURIComponent('Monthly dispatch')}&body=${encodeURIComponent(`Please add ${email.trim()} to the dispatch.`)}`;
    setJoined(true);
    setEmail('');
  };

  const p = clamp01(scrollProgress);
  const sceneIn = phase(p, 0.0, 0.14);
  const topP = phase(p, 0.06, 0.36);
  const logoP = phase(p, 0.25, 0.72);

  return (
    <footer
      id="contact-footer"
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#000000',
        color: '#ffffff',
        padding: 'clamp(4.4rem, 7.6vh, 5.4rem) clamp(0.9rem, 2.6vw, 2.2rem) clamp(0.9rem, 2vh, 1.4rem)',
        overflowX: 'hidden',
        overflowY: 'auto',
        userSelect: 'none',
        opacity: sceneIn,
      }}
    >
      {/* Inner Dark Bento Card with Optimised Grey-White-Blue Fractal Glass Sheen (Img 4 Architecture) */}
      <div
        style={{
          position: 'relative',
          flex: 1,
          minHeight: 0,
          borderRadius: '28px',
          border: '1px solid rgba(186, 230, 253, 0.16)',
          background:
            'linear-gradient(155deg, rgba(226, 232, 240, 0.08) 0%, rgba(148, 163, 184, 0.04) 38%, rgba(234, 255, 0, 0.07) 75%, rgba(15, 23, 42, 0.14) 100%), #07080c',
          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 24px 60px rgba(0, 0, 0, 0.85)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 'clamp(1.4rem, 3.2vh, 2.5rem) clamp(1.4rem, 3.2vw, 3rem) 0',
        }}
      >
        {/* Lightweight Pure-CSS Vertical Fractal Glass Ribs (Grey · White · Blue) */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0px, rgba(148,163,184,0.01) 14px, rgba(56,189,248,0.025) 28px, transparent 42px)',
            maskImage: 'radial-gradient(ellipse at 50% 25%, black 15%, transparent 82%)',
            WebkitMaskImage: 'radial-gradient(ellipse at 50% 25%, black 15%, transparent 82%)',
            pointerEvents: 'none',
          }}
        />

        {/* Top 4-Column Dark Bento Info & Actions Row */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 'clamp(1.2rem, 2.6vw, 2.4rem)',
            alignItems: 'start',
            opacity: topP,
            transform: `translateY(${(1 - topP) * 20}px)`,
          }}
        >
          {/* Col 1: Studio Brief Statement + Newsletter */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h2
              style={{
                fontFamily: 'var(--font-sans)',
                fontWeight: 500,
                fontSize: 'clamp(1.3rem, 1.9vw, 1.85rem)',
                lineHeight: 1.25,
                letterSpacing: '-0.02em',
                color: '#ffffff',
                margin: 0,
              }}
            >
              VRYKS is an independent digital &amp; cinema studio for brands that move.
            </h2>

            {joined ? (
              <div style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '16px', color: '#eaff00' }}>
                You&apos;re in. First dispatch lands soon.
              </div>
            ) : (
              <form onSubmit={handleJoin} style={{ display: 'flex', gap: '8px', maxWidth: '300px' }}>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Monthly dispatch..."
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: '8px 12px',
                    borderRadius: '999px',
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.16)',
                    color: '#ffffff',
                    fontSize: '12px',
                    outline: 'none',
                  }}
                />
                <button
                  type="submit"
                  style={{
                    padding: '8px 16px',
                    borderRadius: '999px',
                    background: '#ffffff',
                    color: '#050505',
                    border: 'none',
                    fontFamily: MONO_FONT,
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Join →
                </button>
              </form>
            )}
          </div>

          {/* Col 2: Explore Navigation */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <div style={{ fontFamily: MONO_FONT, fontSize: '10px', color: 'rgba(255,255,255,0.45)', letterSpacing: '0.16em', marginBottom: '0.7rem', textTransform: 'uppercase' }}>
                Explore
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {[
                  { label: 'Enter', scene: 0.14 },
                  { label: 'Pillars', scene: 0.25 },
                  { label: 'Why us', scene: 0.355 },
                  { label: 'Works', scene: 0.65 },
                ].map((item) => (
                  <li key={item.label}>
                    <button
                      type="button"
                      onClick={() => jumpToScene(item.scene)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        padding: 0,
                        fontSize: '13.5px',
                        color: 'rgba(255,255,255,0.78)',
                        cursor: 'pointer',
                        transition: 'color 0.2s ease, transform 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#ffffff';
                        e.currentTarget.style.transform = 'translateX(4px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = 'rgba(255,255,255,0.78)';
                        e.currentTarget.style.transform = 'translateX(0)';
                      }}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div style={{ fontFamily: MONO_FONT, fontSize: '10px', color: 'rgba(255,255,255,0.45)', letterSpacing: '0.16em', marginBottom: '0.7rem', textTransform: 'uppercase' }}>
                Disciplines
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {['Production', 'Technology', 'Design', 'Branding'].map((lbl) => (
                  <li key={lbl}>
                    <button
                      type="button"
                      onClick={() => jumpToScene(0.25)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        padding: 0,
                        fontSize: '13.5px',
                        color: 'rgba(255,255,255,0.78)',
                        cursor: 'pointer',
                        transition: 'color 0.2s ease, transform 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#ffffff';
                        e.currentTarget.style.transform = 'translateX(4px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = 'rgba(255,255,255,0.78)';
                        e.currentTarget.style.transform = 'translateX(0)';
                      }}
                    >
                      {lbl}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Col 3: Social Chips + Custom Img-6 V Icon Beside Email Link */}
          <div>
            <div style={{ fontFamily: MONO_FONT, fontSize: '10px', color: 'rgba(255,255,255,0.45)', letterSpacing: '0.16em', marginBottom: '0.7rem', textTransform: 'uppercase' }}>
              Connect
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
              {[
                { label: 'LinkedIn', href: STUDIO.linkedin },
              ].map((soc) => (
                <a
                  key={soc.label}
                  href={soc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '4px 12px',
                    borderRadius: '999px',
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    color: '#ffffff',
                    fontSize: '11.5px',
                    textDecoration: 'none',
                    cursor: 'pointer',
                    transition: 'background 0.2s ease, border-color 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.14)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.35)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.14)';
                  }}
                >
                  {soc.label}
                </a>
              ))}
            </div>

            {/* Img-6 Geometric V Icon beside clickable contact@vryks.com with rotating gradient hover */}
            <a
              href="mailto:contact@vryks.com"
              onMouseEnter={() => setMarkHovered(true)}
              onMouseLeave={() => setMarkHovered(false)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '12px',
                padding: '8px 12px 8px 8px',
                borderRadius: '14px',
                background: markHovered ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.03)',
                border: markHovered ? '1px solid rgba(255,255,255,0.28)' : '1px solid rgba(255,255,255,0.10)',
                color: '#ffffff',
                textDecoration: 'none',
                cursor: 'pointer',
                transition: 'background 0.25s ease, border-color 0.25s ease',
              }}
            >
              <VryksLogoMark hovered={markHovered} />
              <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
                <span style={{ fontFamily: MONO_FONT, fontSize: '11.5px', fontWeight: 700, color: '#ffffff' }}>
                  contact@vryks.com
                </span>
                <span style={{ fontSize: '10.5px', color: 'rgba(255,255,255,0.52)' }}>
                  Direct studio inbox ↗
                </span>
              </div>
            </a>
          </div>

          {/* Col 4: React Bits SpecularButton ("START A PROJECT") w/ VRYKS Prismatic Gradient Rim on Hover */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '12px' }}>
            <SpecularButton
              type="button"
              onClick={() => jumpToScene(0.56)}
              size="md"
              radius={999}
              tint="#080a10"
              tintOpacity={0.94}
              baseColor="#27272a"
              chromatic
              gradientColors={['#eaff00', '#22d3ee', '#2563eb', '#f8fafc']}
              followMouse
              proximity={180}
              shineSize={24}
              shineFade={46}
              thickness={2.0}
              glow={1.5}
              intensity={1.35}
              idleIntensity={0.22}
              style={{
                fontFamily: 'var(--font-sans)',
                fontWeight: 700,
                fontSize: '13.5px',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                padding: '16px 32px',
                cursor: 'pointer',
                boxShadow: '0 10px 28px rgba(0, 0, 0, 0.72)',
              }}
            >
              START A PROJECT ↗
            </SpecularButton>

            <button
              type="button"
              onClick={() => jumpToScene(0.56)}
              style={{
                background: 'transparent',
                border: 'none',
                padding: 0,
                color: 'rgba(255,255,255,0.62)',
                fontSize: '12px',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'rgba(255,255,255,0.62)';
              }}
            >
              30-min working session · No pitch deck →
            </button>
          </div>
        </div>

        {/* Bottom Full-Width Heavy Helvetica VRYKS Wordmark Responsive Across All Screen Sizes */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            width: 'calc(100% + clamp(1.6rem, 4vw, 4rem))',
            marginLeft: 'calc(-1 * clamp(0.8rem, 2vw, 2rem))',
            paddingTop: 'clamp(0.4rem, 1.4vh, 1rem)',
            marginBottom: '-0.6%',
            userSelect: 'none',
            overflow: 'hidden',
          }}
        >
          <svg
            viewBox="0 0 1000 254"
            width="100%"
            aria-label="vryks"
            style={{ display: 'block', width: '100%', height: 'auto' }}
          >
            <text
              x="500"
              y="238"
              textAnchor="middle"
              fill="#ffffff"
              dy={wordmarkDy(logoP)}
              rotate={wordmarkRotate(logoP)}
              style={{
                fontFamily: 'var(--font-sans)',
                fontWeight: 900,
                fontSize: '408px',
                letterSpacing: '-0.055em',
              }}
            >
              vryks
            </text>
          </svg>
        </div>
      </div>

      {/* Outside Bottom Footer Strip on Pure Black (Img 4 bottom utility bar) */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.8rem',
          paddingTop: '0.75rem',
          fontFamily: MONO_FONT,
          fontSize: '10.5px',
          color: 'rgba(255,255,255,0.52)',
        }}
      >
        <span>© {STUDIO.founded} {STUDIO.legal} · Made with light, and a little obsession.</span>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px' }}>
          {CITIES.map((city) => {
            const time = now.toLocaleTimeString('en-GB', { timeZone: city.tz, hour: '2-digit', minute: '2-digit', hour12: false });
            return (
              <span key={city.name}>
                <strong style={{ color: '#ffffff', fontWeight: 600 }}>{city.name}</strong> {time}
              </span>
            );
          })}
          <button
            type="button"
            onClick={() => jumpToScene(0)}
            style={{
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.24)',
              color: '#ffffff',
              padding: '4px 12px',
              borderRadius: '999px',
              fontFamily: MONO_FONT,
              fontSize: '10.5px',
              cursor: 'pointer',
            }}
          >
            Re-enter ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
