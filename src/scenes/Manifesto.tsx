import React, { useEffect, useRef, useState } from 'react';
import { animate, useMotionValue } from 'motion/react';
import { setCursor } from '../components/CustomCursor';
import { clamp01, phase } from '../lib/math';
import { KineticText } from '../components/KineticText';

/* ═══════════════════════════════════════════════════════════════════════
   09 — MANIFESTO (100VH · "OUR MANIFESTO" AT TOP · SCROLL WORD-BY-WORD)
   ═══════════════════════════════════════════════════════════════════════ */
function VictorianFlourish({ color, accentColor, flip = false }: { color: string; accentColor: string; flip?: boolean }) {
  return (
    <svg width="340" height="28" viewBox="0 0 340 28" fill="none" style={{ transform: flip ? 'scaleY(-1)' : undefined, opacity: 0.85, maxWidth: '80vw' }}>
      <line x1="0" y1="14" x2="122" y2="14" stroke={color} strokeWidth="0.9" />
      <line x1="218" y1="14" x2="340" y2="14" stroke={color} strokeWidth="0.9" />
      <path d="M122 14 C132 14 134 4 144 4 C150 4 152 10 147 13 C143 15 138 11 142 8" stroke={color} strokeWidth="1.1" strokeLinecap="round" />
      <path d="M218 14 C208 14 206 4 196 4 C190 4 188 10 193 13 C197 15 202 11 198 8" stroke={color} strokeWidth="1.1" strokeLinecap="round" />
      <polygon points="170,3 179,14 170,25 161,14" stroke={accentColor} strokeWidth="1.2" fill="none" />
      <circle cx="154" cy="14" r="2" fill={accentColor} />
      <circle cx="186" cy="14" r="2" fill={accentColor} />
    </svg>
  );
}

const MANIFESTO_WORDS: { text: string; italic?: boolean; red?: boolean }[] = [
  { text: 'We' }, { text: 'believe' }, { text: 'a' }, { text: 'brand' }, { text: 'is' }, { text: 'a' },
  { text: 'film', italic: true, red: true }, { text: 'people' }, { text: 'choose' }, { text: 'to' }, { text: 'keep' },
  { text: 'watching.' }, { text: 'So' }, { text: 'we' }, { text: 'write' }, { text: 'it' }, { text: 'like' },
  { text: 'cinema,', italic: true }, { text: 'design' }, { text: 'it' }, { text: 'like' },
  { text: 'architecture,', italic: true }, { text: 'build' }, { text: 'it' }, { text: 'like' },
  { text: 'software', italic: true }, { text: 'and' }, { text: 'measure' }, { text: 'it' }, { text: 'like' },
  { text: 'a' }, { text: 'funnel.', italic: true, red: true }, { text: 'Everything' }, { text: 'else' }, { text: 'is' },
  { text: 'decoration,' }, { text: 'and' }, { text: "we're" }, { text: 'very' }, { text: 'good' },
  { text: 'at' }, { text: 'decoration', italic: true }, { text: 'too.' },
];

export function ManifestoScene({ scrollProgress = 1 }: { scrollProgress?: number }) {
  const containerRef = useRef<HTMLElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const spotPosRef = useRef({ x: 0, y: 0 });
  const spotRadiusMV = useMotionValue(0);
  const [textHovered, setTextHovered] = useState(false);

  const applyClipPath = (r: number) => {
    const el = spotRef.current;
    if (!el) return;
    // A closed lens draws nothing: skip painting the whole lime copy.
    el.style.visibility = r < 0.5 ? 'hidden' : 'visible';
    el.style.clipPath = `circle(${r.toFixed(1)}px at ${spotPosRef.current.x.toFixed(1)}px ${spotPosRef.current.y.toFixed(1)}px)`;
  };

  useEffect(() => {
    applyClipPath(spotRadiusMV.get());
    const unsub = spotRadiusMV.on('change', applyClipPath);
    return () => unsub();
  }, [spotRadiusMV]);

  useEffect(() => {
    const controls = animate(spotRadiusMV, textHovered ? 72 : 0, {
      duration: 0.40,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [textHovered, spotRadiusMV]);

  const syncSpotCoords = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    spotPosRef.current = { x: clientX - rect.left, y: clientY - rect.top };
    applyClipPath(spotRadiusMV.get());
  };

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    syncSpotCoords(e.clientX, e.clientY);
  };

  const enterText = (e: React.MouseEvent<HTMLElement>) => {
    syncSpotCoords(e.clientX, e.clientY);
    setTextHovered(true);
    setCursor('hover');
  };

  const leaveText = () => {
    setTextHovered(false);
    setCursor('explore');
  };

  const p = clamp01(scrollProgress);
  const sceneIn = phase(p, 0.0, 0.08);
  const bgMix = phase(p, 0.04, 0.36);
  /* The liquid hand-over covers the first ~35% of this scene and the doors into
     Clients close from ~75%, so the reading happens in between. That span gets
     its own stretch of scroll (scenes.ts), so the words land at reading pace. */

  const renderBody = (isInverted: boolean) => {
    const fg = '#ffffff';
    const muted = isInverted ? 'rgba(255,255,255,0.82)' : 'rgba(255,255,255,0.75)';
    const accentRed = isInverted ? '#ffffff' : '#ef4444';
    const titleP = phase(p, 0.3, 0.42);

    return (
      <div
        style={{
          maxWidth: '960px',
          width: '100%',
          height: '100%',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1.2rem',
        }}
      >
        {/* Top-pinned Title + Top Victorian Ornament */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}>
          <h2
            onMouseEnter={isInverted ? undefined : enterText}
            onMouseMove={isInverted ? undefined : handleMove}
            onMouseLeave={isInverted ? undefined : leaveText}
            style={{
              fontFamily: 'var(--font-serif)',
              fontWeight: 500,
              fontSize: 'clamp(1.9rem, 3.2vw, 2.8rem)',
              color: fg,
              margin: 0,
              letterSpacing: '-0.02em',
              cursor: 'default',
            }}
          >
            <KineticText by="char" progress={titleP} parts={[{ text: 'Our ' }, { text: 'manifesto', style: { fontFamily: 'var(--font-serif)', fontStyle: 'normal' } }]} />
          </h2>
          <VictorianFlourish color={muted} accentColor={accentRed} />
        </div>

        {/* Word-by-Word Scroll Reveal Body — triggers big highlight strictly on text hover */}
        <div
          onMouseEnter={isInverted ? undefined : enterText}
          onMouseMove={isInverted ? undefined : handleMove}
          onMouseLeave={isInverted ? undefined : leaveText}
          onTouchStart={
            isInverted
              ? undefined
              : (e) => {
                  const t = e.touches[0];
                  if (t) {
                    syncSpotCoords(t.clientX, t.clientY);
                    setTextHovered(true);
                  }
                }
          }
          onTouchEnd={isInverted ? undefined : leaveText}
          style={{
            textAlign: 'center',
            color: fg,
            fontFamily: 'var(--font-sans)',
            fontWeight: 700,
            fontSize: 'clamp(1.32rem, 3.2vw, 2.9rem)',
            lineHeight: 1.24,
            letterSpacing: '-0.025em',
            padding: '0.35em 0.5em',
            cursor: 'default',
          }}
        >
          {MANIFESTO_WORDS.map((w, idx) => {
            const wordStart = 0.36 + (idx / MANIFESTO_WORDS.length) * 0.3;
            const wp = phase(p, wordStart, wordStart + 0.05);
            return (
              <span
                key={idx}
                style={{
                  display: 'inline-block',
                  marginRight: '0.26em',
                  opacity: isInverted ? wp : 0.14 + wp * 0.86,
                  transform: wp < 1 ? `translateY(${(1 - wp) * 10}px)` : undefined,
                  filter: wp < 0.98 ? `blur(${((1 - wp) * 3).toFixed(2)}px)` : undefined,
                  fontFamily: w.italic ? 'var(--font-serif)' : undefined,
                  fontStyle: 'normal',
                  fontWeight: w.italic ? 400 : 700,
                  color: w.red ? (isInverted ? '#0a165e' : '#f87171') : undefined,
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>

        {/* Bottom Victorian Ornament */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}>
          <VictorianFlourish color={muted} accentColor={accentRed} flip />
        </div>
      </div>
    );
  };

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMove}
      onMouseLeave={leaveText}
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#000000',
        padding: 'clamp(4.4rem, 6.5vh, 4.5rem) clamp(1.1rem, 4vw, 3rem) clamp(1.5rem, 4vh, 3rem)',
        overflow: 'hidden',
        opacity: sceneIn,
      }}
    >
      {/* Dimmed hero blue + brand crimson red radial glow fading smoothly from black */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 78% 18%, rgba(220, 38, 38, 0.26) 0%, transparent 48%), radial-gradient(ellipse at 18% 82%, rgba(239, 68, 68, 0.16) 0%, transparent 46%), radial-gradient(ellipse at 54% 48%, #10269c 0%, #091868 58%, #040926 100%)',
          opacity: bgMix,
          pointerEvents: 'none',
        }}
      />
      <div style={{ position: 'relative', zIndex: 1, flex: 1, display: 'flex', flexDirection: 'column' }}>
        {renderBody(false)}
      </div>

      <div
        ref={spotRef}
        aria-hidden="true"
        data-text-hovered={textHovered ? 'true' : 'false'}
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: 'radial-gradient(ellipse at 50% 45%, #ef4444 0%, #dc2626 68%, #991b1b 100%)',
          padding: 'clamp(4.4rem, 6.5vh, 4.5rem) clamp(1.1rem, 4vw, 3rem) clamp(1.5rem, 4vh, 3rem)',
          pointerEvents: 'none',
          clipPath: 'circle(0px at 50% 50%)',
          willChange: 'clip-path',
        }}
      >
        {renderBody(true)}
      </div>
    </section>
  );
}
