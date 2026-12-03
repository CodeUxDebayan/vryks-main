import { useState } from 'react';
import { motion, AnimatePresence, useTransform, useMotionValueEvent } from 'motion/react';
import { SplittingText } from './ui/splitting-text';
import { jumpToScene, playhead } from '../experience/stage';
import { useIsMobile } from '../hooks/useIsMobile';

const DISCIPLINES = [
  { word: 'WEB', font: 'var(--font-sans)', weight: 500, style: 'normal', tracking: '0.22em', size: '1.0em' },
  { word: 'CREATIVES', font: 'var(--font-serif)', weight: 400, style: 'italic', tracking: '0.12em', size: '1.18em' },
  { word: 'STRATEGY', font: 'var(--font-serif)', weight: 400, style: 'italic', tracking: '0.14em', size: '1.15em' },
  { word: 'IDENTITY', font: 'var(--font-sans)', weight: 500, style: 'normal', tracking: '0.18em', size: '1.25em' },
] as const;

/**
 * The VRYKS wordmark. Opens the film at full size in the centre of frame, then
 * docks into the top-left corner as the hero scrolls and stays there as the
 * home link for the rest of the page.
 */
export function BrandMark({ ready }: { ready: boolean }) {
  const isMobile = useIsMobile();
  const hero = useTransform(playhead, [0, 0.09], [0, 1]);
  const [docked, setDocked] = useState(false);
  const [hovered, setHovered] = useState(false);
  useMotionValueEvent(hero, 'change', (p) => setDocked(p >= 0.18));

  const scale = useTransform(hero, [0, 0.18], [1, isMobile ? 0.24 : 0.16]);
  const x = useTransform(hero, [0, 0.18], ['calc(50vw + -50% + 0px)', isMobile ? 'calc(0vw + 0% + 16px)' : 'calc(0vw + 0% + 40px)']);
  const y = useTransform(hero, [0, 0.18], ['calc(50vh + -50% + 0px)', isMobile ? 'calc(0vh + -50% + 26px)' : 'calc(0vh + -50% + 32px)']);
  const wordsOpacity = useTransform(hero, [0, 0.06], [1, 0]);
  const wordsY = useTransform(hero, [0, 0.06], [0, -20]);

  return (
    <motion.div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        x,
        y,
        scale,
        transformOrigin: 'left center',
        zIndex: 100,
        pointerEvents: docked ? 'auto' : 'none',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 100, rotateX: 45, filter: 'blur(20px)' }}
        animate={ready ? { opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' } : undefined}
        transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        style={{ perspective: '1000px', position: 'relative' }}
      >
        <div style={{ position: 'relative', width: 'clamp(320px, 48vw, 650px)', display: 'flex', justifyContent: 'center' }}>
          <h1 style={{ margin: 0 }}>
            <button
              type="button"
              className="vryks-wordmark"
              aria-label="VRYKS, back to the start"
              tabIndex={docked ? 0 : -1}
              onClick={() => docked && jumpToScene(0)}
            >
              <img src="/v-icon.png" alt="" draggable={false} className="vryks-wordmark__v" />
              <span aria-hidden="true">ryks</span>
            </button>
          </h1>
        </div>

        <motion.div
          style={{
            opacity: wordsOpacity,
            y: wordsY,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'clamp(0.45rem, 2.2vw, 1.2rem)',
            marginTop: '1.2rem',
            padding: '0 0.75rem',
            minHeight: '1.6em',
            color: 'rgba(245, 245, 240, 0.85)',
          }}
        >
          {ready &&
            DISCIPLINES.map((item, idx) => (
              <div key={item.word} style={{ display: 'inline-flex', alignItems: 'center', gap: '1.2rem', pointerEvents: 'none' }}>
                <SplittingText
                  text={item.word}
                  type="words"
                  delay={700 + idx * 200}
                  motionVariants={{
                    initial: { y: 14, x: 0, filter: 'blur(8px)', opacity: 0 },
                    animate: { y: 0, x: 0, filter: 'blur(0px)', opacity: 1 },
                    transition: { duration: 1.3, ease: [0.16, 1, 0.3, 1] },
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    fontFamily: item.font,
                    fontWeight: item.weight,
                    fontStyle: item.style,
                    fontSize: `clamp(11px, 1.2vw, ${item.size})`,
                    letterSpacing: item.tracking,
                    textTransform: 'uppercase',
                  }}
                />
                {idx < DISCIPLINES.length - 1 && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 0.6, scale: 1 }}
                    transition={{ delay: 0.7 + idx * 0.2 + 0.3, duration: 0.6 }}
                    style={{ color: '#eaff00', fontSize: '0.8em' }}
                    aria-hidden="true"
                  >
                    •
                  </motion.span>
                )}
              </div>
            ))}
        </motion.div>

        <AnimatePresence>
          {hovered && !docked && (
            <motion.div
              initial={{ opacity: 0, y: 10, x: '-50%' }}
              animate={{ opacity: 1, y: 0, x: '-50%' }}
              exit={{ opacity: 0, y: 10, x: '-50%' }}
              transition={{ duration: 0.2 }}
              style={{
                position: 'absolute',
                bottom: '-40px',
                left: '50%',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                color: '#eaff00',
                letterSpacing: '0.12em',
                pointerEvents: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              [ Scroll down ]
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
