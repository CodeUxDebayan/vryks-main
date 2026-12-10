import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { jumpToScene } from '../experience/stage';
import { NAV_SCENES, sceneById } from '../experience/scenes';
import { ambient, useAmbient } from '../experience/audio';
import { DISCIPLINES, STUDIO } from '../data/studio';
import { openBooking } from '../lib/booking';

const SERVICE_FACES = [
  { font: 'var(--font-sans)', style: 'normal', weight: 500 },
  { font: 'var(--font-serif)', style: 'italic', weight: 400 },
  { font: 'var(--font-sans)', style: 'normal', weight: 500 },
  { font: 'var(--font-serif)', style: 'italic', weight: 400 },
  { font: 'var(--font-sans)', style: 'normal', weight: 500 },
  { font: 'var(--font-serif)', style: 'italic', weight: 400 },
] as const;

const ease = [0.16, 1, 0.3, 1] as const;

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const audio = useAmbient();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (progress: number) => {
    setOpen(false);
    jumpToScene(progress);
  };

  const book = () => {
    setOpen(false);
    openBooking();
  };

  return (
    <>
      <div className="vryks-mobile-nav-trigger">
        <button type="button" className="vryks-mobile-book" onClick={book}>
          Book a session
        </button>
        <motion.button
          type="button"
          onClick={() => setOpen(!open)}
          whileTap={{ scale: 0.9 }}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          className="vryks-burger"
        >
          <motion.span animate={{ rotate: open ? 45 : 0, y: open ? 6.5 : 0 }} transition={{ type: 'spring', stiffness: 320, damping: 26 }} />
          <motion.span animate={{ opacity: open ? 0 : 1, scaleX: open ? 0.4 : 1 }} transition={{ duration: 0.18 }} />
          <motion.span animate={{ rotate: open ? -45 : 0, y: open ? -6.5 : 0 }} transition={{ type: 'spring', stiffness: 320, damping: 26 }} />
        </motion.button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-overlay"
            role="dialog"
            aria-label="Site index"
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(100% 0% 0% 0%)' }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            className="vryks-mobile-overlay"
          >
            <nav style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 32 }}>
              {NAV_SCENES.map((s, i) => (
                <motion.a
                  key={s.id}
                  href={`#${s.id}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.12 + i * 0.04, duration: 0.42, ease }}
                  onClick={(e) => {
                    e.preventDefault();
                    go(s.jump);
                  }}
                  className="vryks-mobile-link"
                >
                  <span>
                    <span className="vryks-mobile-link__idx">{s.index}</span>
                    {s.nav.toUpperCase()}
                  </span>
                  <span aria-hidden="true" style={{ color: 'rgba(255,255,255,0.4)' }}>↗</span>
                </motion.a>
              ))}
            </nav>

            <p className="vryks-mobile-caption">Services</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 32 }}>
              {DISCIPLINES.map((d, i) => (
                <motion.button
                  key={d.name}
                  type="button"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + i * 0.05, duration: 0.38, ease }}
                  onClick={() => go(sceneById('pillars').jump)}
                  className="vryks-mobile-chip"
                  style={{ fontFamily: SERVICE_FACES[i].font, fontStyle: SERVICE_FACES[i].style, fontWeight: SERVICE_FACES[i].weight }}
                >
                  {d.name}
                </motion.button>
              ))}
            </div>

            <motion.button
              type="button"
              onClick={ambient.toggle}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="vryks-mobile-audio"
              data-on={audio.playing}
            >
              <span className="vryks-mobile-audio__bars" aria-hidden="true">
                {[0.6, 1.0, 0.4, 0.8].map((h, idx) => (
                  <motion.span
                    key={idx}
                    animate={audio.playing ? { scaleY: [0.25, h, 0.2, h * 0.95, 0.25] } : { scaleY: 0.25 }}
                    transition={audio.playing ? { duration: 0.75 + idx * 0.15, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
                  />
                ))}
              </span>
              {audio.playing ? 'AMBIENT SOUND [ON]' : 'AMBIENT SOUND [OFF]'}
            </motion.button>

            <motion.button
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.66, duration: 0.4 }}
              onClick={book}
              className="vryks-obsidian-lime-btn vryks-obsidian-lime-btn--white"
              style={{ width: '100%' }}
            >
              <span className="vryks-obsidian-lime-btn__core" style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 600, padding: '12px 24px' }}>
                <span className="vryks-obsidian-lime-btn__text">Book a Working Session ↗</span>
              </span>
            </motion.button>

            <motion.a
              href={`mailto:${STUDIO.email}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.72 }}
              className="vryks-mobile-foot"
            >
              <span>{STUDIO.email}</span>
              <span>{STUDIO.city.toUpperCase()}, IN</span>
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
