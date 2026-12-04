import { useState } from 'react';
import { motion, useTransform, useMotionValueEvent } from 'motion/react';
import { jumpToScene, playhead } from '../experience/stage';
import { useIsMobile } from '../hooks/useIsMobile';

/**
 * The VRYKS wordmark. Opens the film at full size in the centre of frame, then
 * docks into the top-left corner as the hero scrolls and stays there as the
 * home link for the rest of the page.
 */
export function BrandMark({ ready }: { ready: boolean }) {
  const isMobile = useIsMobile();
  const hero = useTransform(playhead, [0, 0.09], [0, 1]);
  const [docked, setDocked] = useState(false);
  useMotionValueEvent(hero, 'change', (p) => setDocked(p >= 0.18));

  const scale = useTransform(hero, [0, 0.18], [1, isMobile ? 0.24 : 0.16]);
  const x = useTransform(hero, [0, 0.18], ['calc(50vw + -50% + 0px)', isMobile ? 'calc(0vw + 0% + 16px)' : 'calc(0vw + 0% + 40px)']);
  const y = useTransform(hero, [0, 0.18], ['calc(50vh + -50% + 0px)', isMobile ? 'calc(0vh + -50% + 26px)' : 'calc(0vh + -50% + 32px)']);
  const hintOpacity = useTransform(hero, [0, 0.05], [1, 0]);

  return (
    <motion.div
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
      <motion.div style={{ position: 'relative' }}>
        <div style={{ position: 'relative', width: 'clamp(320px, 48vw, 650px)', display: 'flex', justifyContent: 'center' }}>
          <h1 style={{ margin: 0 }}>
            <button
              type="button"
              className="vryks-wordmark"
              aria-label="VRYKS, back to the start"
              tabIndex={docked ? 0 : -1}
              onClick={() => docked && jumpToScene(0)}
            >
              {/* Each glyph rises out of its own mask, the V first. */}
              {['v', 'r', 'y', 'k', 's'].map((ch, i) => (
                <span key={ch} className="wm-ch" aria-hidden="true">
                  <motion.span
                    initial={{ y: '115%', rotate: 10 }}
                    animate={ready ? { y: '0%', rotate: 0 } : undefined}
                    transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1], delay: 0.15 + i * 0.09 }}
                    style={{ transformOrigin: '0% 100%' }}
                  >
                    {ch === 'v' ? <img src="/v-icon.png" alt="" draggable={false} className="vryks-wordmark__v" /> : ch}
                  </motion.span>
                </span>
              ))}
            </button>
          </h1>
        </div>

        {!docked && (
          <motion.div className="wm-hint" style={{ x: '-50%', opacity: hintOpacity }}>
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={ready ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 1.05 }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}
            >
              <i />
              Scroll to enter
            </motion.span>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}
