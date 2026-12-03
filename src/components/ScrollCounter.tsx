import { useEffect, useRef, useState } from 'react';
import { motion, useSpring, AnimatePresence } from 'motion/react';
import { playhead } from '../experience/stage';
import { sceneAt } from '../experience/scenes';
import { phase } from '../lib/math';

const RADIUS = 20;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Cursor-following ring showing how far through the current scene you are. */
export function ScrollCounter() {
  const [moved, setMoved] = useState(false);
  const x = useSpring(-100, { damping: 28, stiffness: 350, mass: 0.5 });
  const y = useSpring(-100, { damping: 28, stiffness: 350, mass: 0.5 });
  const ring = useRef<SVGCircleElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const icon = useRef<HTMLImageElement>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x.set(e.clientX + 24);
      y.set(e.clientY + 18);
      setMoved(true);
      // Step aside over anything you can click, so it never sits on a menu or a button.
      const over = (e.target as Element | null)?.closest?.('a, button, input, [role="slider"], .vryks-notch');
      if (box.current) box.current.toggleAttribute('data-yield', !!over);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [x, y]);

  useEffect(() => {
    if (!moved) return;
    let last = -1;
    const paint = (g: number) => {
      const s = sceneAt(g);
      const v = Math.round(phase(g, s.span[0], s.span[1]) * 100);
      if (v === last) return;
      last = v;
      if (ring.current) ring.current.style.strokeDashoffset = String(CIRCUMFERENCE - (v / 100) * CIRCUMFERENCE);
      if (num.current) {
        num.current.textContent = v > 0 ? String(v) : '';
        num.current.style.display = v > 0 ? 'block' : 'none';
      }
      if (icon.current) icon.current.dataset.small = String(v > 0);
    };
    paint(playhead.get());
    return playhead.on('change', paint);
  }, [moved]);

  return (
    <AnimatePresence>
      {moved && (
        <motion.div
          aria-hidden="true"
          ref={box}
          className="vryks-counter"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.6 }}
          transition={{ type: 'spring', damping: 22, stiffness: 320 }}
          style={{ x, y }}
        >
          <svg width="46" height="46" viewBox="0 0 48 48">
            <circle cx="24" cy="24" r={RADIUS} stroke="rgba(255, 255, 255, 0.12)" strokeWidth="2.4" fill="none" />
            <circle
              ref={ring}
              cx="24"
              cy="24"
              r={RADIUS}
              stroke="#eaff00"
              strokeWidth="2.4"
              fill="none"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE}
              strokeLinecap="round"
            />
          </svg>
          <div className="vryks-counter__face">
            <img ref={icon} src="/v-icon.png" alt="" draggable={false} data-small="false" />
            <span ref={num} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
