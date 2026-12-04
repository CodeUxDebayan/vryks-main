import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { playhead } from '../experience/stage';
import { phase } from '../lib/math';
import { VISOR, visorOnScreen } from './visor';

const SRC = '/hero-bg.webp';
const NATURAL = { w: 1672, h: 941 };
/** Hero-local window (hero progress = playhead / 0.09): the first scroll lights the statue. */
const REVEAL: [number, number] = [0.02 * 0.09, 0.2 * 0.09];


/** object-fit: cover geometry for the statue inside a box. */
function coverBox(w: number, h: number, posX: number) {
  const scale = Math.max(w / NATURAL.w, h / NATURAL.h);
  const drawnW = NATURAL.w * scale;
  const drawnH = NATURAL.h * scale;
  return { drawnW, drawnH, offX: (w - drawnW) * posX, offY: (h - drawnH) * 0.5 };
}

/**
 * The statue rises out of the dark as one piece on the first scroll: it
 * settles from slightly close while a single band of light crosses the stone.
 */
export function StatueReveal({ mobile }: { mobile: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const posX = mobile ? 0.62 : 0.5;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const b = coverBox(r.width, r.height, posX);
      const vx = r.left + b.offX + VISOR.x * b.drawnW;
      const vy = r.top + b.offY + VISOR.y * b.drawnH;
      visorOnScreen.x = vx / window.innerWidth;
      visorOnScreen.y = vy / window.innerHeight;
    };
    measure();
    el.querySelector('img')?.decode?.().catch(() => {});
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [posX]);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      tl.fromTo('.statue-whole', { scale: 1.16, opacity: 0 }, { scale: 1, opacity: 1, duration: 1, ease: 'expo.out' }, 0)
        .fromTo('.statue-dark', { opacity: 0.85 }, { opacity: 0, duration: 0.8, ease: 'power2.out' }, 0.1)
        .fromTo('.statue-light', { xPercent: -140, opacity: 0 }, { xPercent: 160, opacity: 1, duration: 0.7, ease: 'power2.inOut' }, 0.15)
        .to('.statue-light', { opacity: 0, duration: 0.15 }, 0.75);
      const set = (g: number) => tl.progress(phase(g, REVEAL[0], REVEAL[1]));
      set(playhead.get());
      return playhead.on('change', set);
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={root} className="statue">
      <img className="statue-whole" src={SRC} alt="" decoding="async" fetchPriority="high" style={{ objectPosition: `${posX * 100}% center` }} />
      <div className="statue-dark" aria-hidden="true" />
      <div className="statue-light" aria-hidden="true" />
    </div>
  );
}
