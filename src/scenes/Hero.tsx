import { Fragment, useState } from 'react';
import { motion, useTransform, cubicBezier, type MotionValue } from 'motion/react';
import Text3DFlip, { HeaderHoverContext } from '../components/ui/text-3d-flip';
import { jumpToScene, playhead } from '../experience/stage';
import { sceneById } from '../experience/scenes';
import { openBooking } from '../lib/booking';
import { useIsMobile } from '../hooks/useIsMobile';
import { StatueReveal } from './HeroStatue';

const expoOut = cubicBezier(0.16, 1, 0.3, 1);

const HEADLINE: { word: string; tone?: 'muted' | 'lime'; face: 'sans' | 'serif'; fx?: 'focus' | 'flip'; breakAfter?: boolean }[] = [
  { word: 'Look', face: 'sans' },
  { word: 'like', face: 'sans', tone: 'muted' },
  { word: 'a', face: 'sans', tone: 'muted' },
  { word: 'film.', face: 'serif', tone: 'lime', fx: 'focus', breakAfter: true },
  { word: 'Sell', face: 'sans' },
  { word: 'like', face: 'sans', tone: 'muted' },
  { word: 'a', face: 'sans', tone: 'muted' },
  { word: 'funnel.', face: 'sans', fx: 'flip' },
];

const FACES = {
  sans: { fontFamily: 'var(--font-sans)', fontWeight: 500, letterSpacing: '-0.055em' },
  serif: { fontFamily: 'var(--font-serif)', fontWeight: 400, letterSpacing: '0em', fontStyle: 'italic' },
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
  const isFilm = item.fx === 'focus';
  const isFunnel = item.fx === 'flip';
  // The lens finds focus on "film" a beat after the rest of the line lands.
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
  const [hovered, setHovered] = useState(false);

  // The statue holds the frame in full light, then the whole set slides off to
  // the left as the studio arrives from the right.
  const slide = useTransform(studio, [0, 0.18], [0, -100], { ease: cubicBezier(0.76, 0, 0.24, 1) });
  const bgX = useTransform(slide, (v) => `${v}vw`);
  const bgVisibility = useTransform(studio, (s) => (s > 0.2 ? 'hidden' : 'visible'));
  const bgFade = useTransform(studio, [0, 0.14], [1, 0], { ease: cubicBezier(0.33, 0, 0.67, 1) });

  const contentOpacity = useTransform(progress, [0.06, 0.16], [0, 1]);
  const contentEvents = useTransform([progress, studio], ([p, st]: number[]) => (p > 0.06 && st < 0.05 ? 'auto' : 'none'));
  const headerLeft = useTransform(progress, [0.06, 0.21], ['50%', '0%'], { ease: expoOut });
  const headerTop = useTransform(progress, [0.06, 0.21], ['36vh', 'calc(14vh - 20px)'], { ease: expoOut });
  const subOpacity = useTransform(progress, [0.21, 0.47], [0, 1]);
  const subY = useTransform(progress, [0.21, 0.47], [18, 0], { ease: expoOut });
  const subColor = useTransform(progress, [0.47, 0.73], ['rgba(245, 245, 240, 0.95)', 'rgba(245, 245, 240, 0.55)']);
  const subSpanColor = useTransform(progress, [0.47, 0.73], ['rgba(245, 245, 240, 0.75)', 'rgba(245, 245, 240, 0.35)']);
  const extraOpacity = useTransform(progress, [0.47, 0.73], [0, 1]);
  const extraY = useTransform(progress, [0.47, 0.73], [14, 0], { ease: expoOut });
  const ctaEvents = useTransform(progress, (p) => (p > 0.6 ? 'auto' : 'none'));

  return (
    <>
      {/* The statue: antique stone, a sci-fi eye */}
      <motion.div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 5,
          pointerEvents: 'none',
          overflow: 'hidden',
          visibility: bgVisibility,
          x: bgX,
          opacity: bgFade,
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
          <StatueReveal mobile={isMobile} />
        </div>
        {/* Only a floor shade under the copy, so the statue stays fully lit. */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to bottom, transparent 62%, rgba(5,5,5,0.5) 100%)',
          }}
        />
        {/* On a phone the copy covers the statue, so it dims as the text arrives. */}
        {isMobile && <motion.div style={{ position: 'absolute', inset: 0, background: 'rgba(5,6,12,0.55)', opacity: subOpacity }} />}
      </motion.div>

      {/* Copy */}
      <motion.div style={{ opacity: contentOpacity, x: bgX, position: 'absolute', inset: 0, zIndex: 10, pointerEvents: contentEvents }}>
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
                aria-label="Look like a film. Sell like a funnel."
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                style={{
                  position: 'relative',
                  display: 'flex',
                  flexWrap: 'wrap',
                  columnGap: '0.26em',
                  rowGap: '0.05em',
                  fontSize: 'clamp(2.1rem, 4.8vw, 5.8rem)',
                  lineHeight: 1.03,
                  color: '#f5f5f0',
                  margin: 0,
                }}
              >
                <HeaderHoverContext.Provider value={hovered}>
                  {HEADLINE.map((item, i) => (
                    <Fragment key={i}>
                      <HeadlineWord item={item} i={i} progress={progress} hovered={hovered} />
                      {/* The two sentences each get their own line. */}
                      {item.breakAfter && <span aria-hidden="true" style={{ flexBasis: '100%', height: 0 }} />}
                    </Fragment>
                  ))}
                </HeaderHoverContext.Provider>
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '36px' }}>
                <motion.p
                  style={{
                    width: 'min(560px, calc(100vw - 2.2rem))',
                    opacity: subOpacity,
                    y: subY,
                    fontFamily: 'var(--font-sans)',
                    fontSize: isMobile ? '15px' : 'clamp(16px, 1.45vw, 20px)',
                    letterSpacing: isMobile ? '0.01em' : '0.03em',
                    color: isMobile ? 'rgba(245, 245, 240, 0.92)' : subColor,
                    lineHeight: 1.47,
                    margin: 0,
                  }}
                >
                  Most brands have to choose: the studio that makes them beautiful, or the team that makes them sell. VRYKS does both, under one roof. Strategy, creative, content, technology, production and growth, run by one senior team.
                  <motion.span style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', columnGap: '12px', rowGap: '2px', marginTop: '16px', color: isMobile ? 'rgba(245, 245, 240, 0.7)' : subSpanColor,fontFamily: 'var(--font-sans)', fontStyle: 'normal', fontSize: '1em', letterSpacing: '0.01em' }}>
                    <span>Films people finish.</span>
                    <span>Websites that close.</span>
                    <span>Content people save.</span>
                    <span>Ads that earn their budget.</span>
                  </motion.span>
                </motion.p>

                <motion.div style={{ opacity: extraOpacity, y: extraY, display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', pointerEvents: ctaEvents, perspective: '1000px' }}>
                  <motion.button
                    type="button"
                    className="vryks-hero-primary"
                    onClick={() => openBooking()}
                    whileHover={{ scale: 1.05, y: -4, rotateX: 10, rotateY: -8, rotateZ: 1.2 }}
                    whileTap={{ scale: 0.96, y: 0, rotateX: 0, rotateY: 0 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                  >
                    <span className="vryks-hero-primary__sheen" aria-hidden="true" />
                    <span style={{ position: 'relative', zIndex: 2 }}>BOOK A WORKING SESSION</span>
                    <span className="vryks-hero-primary__arrow" aria-hidden="true">↗</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    className="vryks-hero-secondary"
                    onClick={() => jumpToScene(sceneById('works').jump)}
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.98, y: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    SEE THE WORK
                  </motion.button>
                </motion.div>
              </div>
            </motion.div>

            <motion.div className="hero-corner" style={{ position: 'absolute', bottom: '4vh', right: 0, opacity: extraOpacity, textAlign: 'right' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', letterSpacing: '0.2em', color: 'rgba(245,245,240,0.22)', lineHeight: 2.2 }}>
                <div>A CREATIVE AND MEDIA STUDIO</div>
                <div>EST. INDIA.</div>
                <div style={{ color: 'rgba(234, 255, 0, 0.32)', marginTop: '4px' }}>OPERATING GLOBALLY.</div>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </>
  );
}
