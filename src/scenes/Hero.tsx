import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useTransform, useMotionValueEvent, cubicBezier, type MotionValue } from 'motion/react';
import { PrismHeroScene } from '../gl/PrismHeroScene';
import { setCursor } from '../components/CustomCursor';
import Text3DFlip, { HeaderHoverContext } from '../components/ui/text-3d-flip';
import { jumpToScene, playhead } from '../experience/stage';
import { sceneById } from '../experience/scenes';
import { useIsMobile } from '../hooks/useIsMobile';
import { StatueReveal, StatueCallouts } from './HeroStatue';

const expoOut = cubicBezier(0.16, 1, 0.3, 1);

const HEADLINE: { word: string; tone?: 'muted' | 'lime'; face: 'sans' | 'serif' }[] = [
  { word: 'Positioning', face: 'sans' },
  { word: 'brands', face: 'sans' },
  { word: 'to', face: 'sans' },
  { word: 'look', face: 'sans' },
  { word: 'like', face: 'sans', tone: 'muted' },
  { word: 'a', face: 'serif', tone: 'lime' },
  { word: 'FILM', face: 'serif', tone: 'lime' },
  { word: 'and', face: 'sans', tone: 'muted' },
  { word: 'sell', face: 'sans' },
  { word: 'like', face: 'sans' },
  { word: 'a', face: 'sans', tone: 'muted' },
  { word: 'FUNNEL', face: 'sans' },
];

const FACES = {
  sans: { fontFamily: 'var(--font-sans)', fontWeight: 500, letterSpacing: '-0.035em' },
  serif: { fontFamily: 'var(--font-serif)', fontWeight: 400, letterSpacing: '0.02em', fontStyle: 'italic' },
} as const;

/** One headline word, rising out of its own mask as the playhead passes it. */
function HeadlineWord({
  item,
  i,
  progress,
  hovered,
}: {
  item: (typeof HEADLINE)[number];
  i: number;
  progress: MotionValue<number>;
  hovered: boolean;
}) {
  const start = 0.06 + i * 0.0105;
  const y = useTransform(progress, [start, start + 0.05], ['108%', '0%'], { ease: expoOut });
  const rotate = useTransform(progress, [start, start + 0.05], [6, 0], { ease: expoOut });
  const isFilm = item.word === 'FILM';
  const isFunnel = item.word === 'FUNNEL';
  // The lens finds focus on FILM a beat after the rest of the line lands.
  const blur = useTransform(progress, [0.06, 0.12, 0.18], ['blur(12px)', 'blur(8px)', 'blur(0px)']);

  return (
    <span style={{ display: 'inline-block', overflow: 'hidden', padding: '0.04em 0.06em 0.12em', margin: '-0.04em -0.06em -0.12em' }}>
      <motion.span
        style={{
          display: 'inline-block',
          y,
          rotate,
          transformOrigin: '0% 100%',
          position: 'relative',
          ...FACES[item.face],
          color: item.tone === 'lime' ? '#eaff00' : item.tone === 'muted' ? 'rgba(245,245,240,0.65)' : undefined,
          ...(isFilm ? { filter: blur } : {}),
          ...(isFilm || isFunnel ? { padding: '0 8px' } : {}),
        }}
      >
        {isFilm ? (
          <span style={{ position: 'relative', display: 'inline-block' }}>
            {item.word}
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{ opacity: hovered ? 1 : 0, scale: hovered ? 1 : 1.5 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              style={{ position: 'absolute', inset: '-4px -8px', pointerEvents: 'none' }}
            >
              {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
                <span
                  key={c}
                  style={{
                    position: 'absolute',
                    width: 6,
                    height: 6,
                    [c[0] === 't' ? 'top' : 'bottom']: 0,
                    [c[1] === 'l' ? 'left' : 'right']: 0,
                    [c[0] === 't' ? 'borderTop' : 'borderBottom']: '2px solid #eaff00',
                    [c[1] === 'l' ? 'borderLeft' : 'borderRight']: '2px solid #eaff00',
                  }}
                />
              ))}
            </motion.span>
          </span>
        ) : isFunnel ? (
          <Text3DFlip as="span" className="inline-flex" rotateDirection="top">
            {item.word}
          </Text3DFlip>
        ) : (
          item.word
        )}
      </motion.span>
    </span>
  );
}

export function HeroScene() {
  const isMobile = useIsMobile();
  const progress = useTransform(playhead, [0, 0.09], [0, 1]);
  const studio = useTransform(playhead, [0.08, 0.2], [0, 1]);
  const [prismActive, setPrismActive] = useState(true);
  const [hovered, setHovered] = useState(false);
  useMotionValueEvent(progress, 'change', (p) => setPrismActive(p <= 0.05));

  // Stage 1: the prism field gives way to the statue, which builds itself from fragments.
  const prismOpacity = useTransform(progress, [0, 0.08], [1, 0]);
  const bgIn = useTransform(progress, [0.02, 0.05], [0, 1]);
  const bgOut = useTransform(studio, [0.16, 0.32], [1, 0]);
  const bgOpacity = useTransform([bgIn, bgOut], ([i, o]: number[]) => i * o);
  const bgVisibility = useTransform(bgOpacity, (o) => (o < 0.005 ? 'hidden' : 'visible'));
  // Leaving for the studio: the camera pushes into the glowing visor until its
  // light is all that is left. Transform only, no blur.
  const bgScale = useTransform(studio, (s) => 1 + Math.min(1, Math.max(0, s / 0.32)) ** 2.6 * 7);
  const [visor, setVisor] = useState<[number, number]>([window.innerWidth * 0.75, window.innerHeight * 0.38]);
  const onVisor = useCallback((x: number, y: number) => setVisor([x, y]), []);

  const contentOpacity = useTransform(progress, [0.06, 0.16, 0.7, 0.95], [0, 1, 1, 0]);
  const contentEvents = useTransform(progress, (p) => (p > 0.06 && p < 0.95 ? 'auto' : 'none'));
  const headerLeft = useTransform(progress, [0.06, 0.21], ['50%', '0%'], { ease: expoOut });
  const headerTop = useTransform(progress, [0.06, 0.21], ['36vh', 'calc(14vh - 20px)'], { ease: expoOut });
  const subOpacity = useTransform(progress, [0.21, 0.47], [0, 1]);
  const subY = useTransform(progress, [0.21, 0.47], [18, 0], { ease: expoOut });
  const subColor = useTransform(progress, [0.47, 0.73], ['rgba(245, 245, 240, 0.95)', 'rgba(245, 245, 240, 0.55)']);
  const subSpanColor = useTransform(progress, [0.47, 0.73], ['rgba(245, 245, 240, 0.75)', 'rgba(245, 245, 240, 0.35)']);
  const extraOpacity = useTransform(progress, [0.47, 0.73], [0, 1]);
  const extraY = useTransform(progress, [0.47, 0.73], [14, 0], { ease: expoOut });
  const ctaEvents = useTransform(progress, (p) => (p > 0.6 ? 'auto' : 'none'));

  // Breathing light on the statue, sped up by quick pointer moves. Runs on an
  // overlay's opacity so the compositor does the work, and sleeps off-screen.
  const shadeRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let speed = 0.25;
    let phaseT = 0;
    let lastPos: { x: number; y: number } | null = null;
    const onMove = (e: PointerEvent) => {
      if (lastPos) {
        const dist = Math.hypot(e.clientX - lastPos.x, e.clientY - lastPos.y);
        if (dist > 18) speed = Math.min(3.5, speed + (dist - 18) ** 1.4 * 0.008);
      }
      lastPos = { x: e.clientX, y: e.clientY };
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (document.hidden || !shadeRef.current || studio.get() > 0.34) return;
      speed += (0.25 - speed) * Math.min(1, dt * 1.8);
      phaseT += speed * dt * 1.2;
      shadeRef.current.style.opacity = (0.1 - Math.sin(phaseT) * 0.1).toFixed(3);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, [studio]);

  return (
    <>
      {/* Prism field: the light that opens the film */}
      <motion.div aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: 4, pointerEvents: 'none', overflow: 'hidden', opacity: prismOpacity }}>
        <PrismHeroScene active={prismActive} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse at 50% 50%, transparent 56%, rgba(5,5,8,0.52) 100%), linear-gradient(to bottom, rgba(4,4,7,0.18) 0%, transparent 25%, transparent 78%, #050505 100%)',
          }}
        />
      </motion.div>

      {/* The statue: antique stone, a sci-fi eye */}
      <motion.div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 5,
          pointerEvents: 'none',
          overflow: 'hidden',
          opacity: bgOpacity,
          visibility: bgVisibility,
          scale: bgScale,
          transformOrigin: `${visor[0]}px ${visor[1]}px`,
        }}
      >
        <div
          className="vryks-stage-cover"
          style={{
            height: isMobile ? '100%' : undefined,
            width: isMobile ? '100%' : undefined,
            aspectRatio: isMobile ? 'auto' : '16 / 9',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <StatueReveal mobile={isMobile} onVisor={onVisor} />
          <div ref={shadeRef} style={{ position: 'absolute', inset: 0, background: '#000', opacity: 0.1 }} />
        </div>

        {!isMobile && <StatueCallouts />}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'repeating-linear-gradient(to bottom, rgba(255, 255, 255, 0.035) 0px, rgba(255, 255, 255, 0.035) 1px, transparent 1px, transparent 3px)',
            opacity: 0.65,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse at 25% 45%, rgba(5,5,5,0.22) 0%, rgba(5,5,5,0.08) 65%, rgba(5,5,5,0.42) 100%), linear-gradient(to bottom, rgba(5,5,5,0.14) 0%, transparent 40%, rgba(5,5,5,0.44) 88%, #050505 100%)',
          }}
        />
      </motion.div>

      {/* Copy */}
      <motion.div style={{ opacity: contentOpacity, position: 'absolute', inset: 0, zIndex: 10, pointerEvents: contentEvents }}>
        <motion.div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            backgroundImage: 'linear-gradient(rgba(245,245,240,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(245,245,240,0.015) 1px, transparent 1px)',
            backgroundSize: '80px 80px',
            maskImage: 'radial-gradient(ellipse at center, transparent 30%, black 80%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, transparent 30%, black 80%)',
            opacity: extraOpacity,
          }}
        />

        <div style={{ position: 'absolute', inset: 0, padding: '0 clamp(1.1rem, 3.5vw, 2.5rem)', pointerEvents: 'none', zIndex: 50 }}>
          <div style={{ position: 'relative', width: '100%', height: '100vh' }}>
            <motion.div
              style={{
                position: 'absolute',
                left: headerLeft,
                top: headerTop,
                marginTop: '44px',
                width: 'min(750px, calc(100vw - 2.2rem))',
                pointerEvents: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '24px',
              }}
            >
              <h2
                aria-label="Positioning brands to look like a film and sell like a funnel"
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                style={{
                  position: 'relative',
                  display: 'flex',
                  flexWrap: 'wrap',
                  columnGap: '0.26em',
                  rowGap: '0.05em',
                  fontSize: 'clamp(2.1rem, 4.8vw, 5.8rem)',
                  lineHeight: 0.95,
                  color: '#f5f5f0',
                  margin: 0,
                }}
              >
                <HeaderHoverContext.Provider value={hovered}>
                  {HEADLINE.map((item, i) => (
                    <HeadlineWord key={i} item={item} i={i} progress={progress} hovered={hovered} />
                  ))}
                </HeaderHoverContext.Provider>
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <motion.p
                  style={{
                    width: 'min(560px, calc(100vw - 2.2rem))',
                    opacity: subOpacity,
                    y: subY,
                    fontFamily: 'var(--font-sans)',
                    fontSize: 'clamp(17px, 1.8vw, 22px)',
                    letterSpacing: '0.01em',
                    color: subColor,
                    lineHeight: 1.55,
                    margin: 0,
                  }}
                >
                  VRYKS builds brands that look like cinema, communicate like strategy, and sell like engineered systems.
                  <motion.span style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '0.6em', marginTop: '1rem', color: subSpanColor, fontFamily: 'var(--font-serif)', fontStyle: 'italic' }}>
                    <span style={{ fontSize: '1.05em' }}>One studio.</span>
                    <span style={{ fontSize: '1.2em' }}>Every discipline.</span>
                    <span style={{ fontSize: '1.4em' }}>Own your results.</span>
                  </motion.span>
                </motion.p>

                <motion.div style={{ opacity: extraOpacity, y: extraY, display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', pointerEvents: ctaEvents, perspective: '1000px' }}>
                  <motion.button
                    type="button"
                    className="vryks-hero-primary"
                    onClick={() => jumpToScene(sceneById('session').jump)}
                    onMouseEnter={() => setCursor('enter')}
                    onMouseLeave={() => setCursor('explore')}
                    whileHover={{ scale: 1.05, y: -4, rotateX: 10, rotateY: -8, rotateZ: 1.2 }}
                    whileTap={{ scale: 0.96, y: 0, rotateX: 0, rotateY: 0 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                  >
                    <span className="vryks-hero-primary__sheen" aria-hidden="true" />
                    <span style={{ position: 'relative', zIndex: 2 }}>BOOK A CALL</span>
                    <span className="vryks-hero-primary__arrow" aria-hidden="true">↗</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    className="vryks-hero-secondary"
                    onClick={() => jumpToScene(sceneById('works').jump)}
                    onMouseEnter={() => setCursor('hover')}
                    onMouseLeave={() => setCursor('explore')}
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.98, y: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    SEE THE WORK
                  </motion.button>
                </motion.div>
              </div>
            </motion.div>

            <motion.div style={{ position: 'absolute', bottom: '4vh', right: 0, opacity: extraOpacity, textAlign: 'right' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', letterSpacing: '0.2em', color: 'rgba(245,245,240,0.22)', lineHeight: 2.2 }}>
                <div>VRYKS MEDIA LLP</div>
                <div>KOLKATA, IN</div>
                <div style={{ color: 'rgba(234, 255, 0, 0.32)', marginTop: '4px' }}>EST. 2026</div>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </>
  );
}
