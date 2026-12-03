import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { playhead } from '../experience/stage';
import { phase } from '../lib/math';
import { VISOR, visorOnScreen } from './visor';

gsap.registerPlugin(DrawSVGPlugin, ScrambleTextPlugin);

const SRC = '/hero-bg.webp';
const NATURAL = { w: 1672, h: 941 };

/** Hero-local windows (hero progress = playhead / 0.09). */
const REVEAL: [number, number] = [0.02 * 0.09, 0.2 * 0.09];
const ANNOTATE: [number, number] = [0.15 * 0.09, 0.3 * 0.09];

/** object-fit: cover geometry for the statue inside a box. */
function coverBox(w: number, h: number, posX: number) {
  const scale = Math.max(w / NATURAL.w, h / NATURAL.h);
  const drawnW = NATURAL.w * scale;
  const drawnH = NATURAL.h * scale;
  return { drawnW, drawnH, offX: (w - drawnW) * posX, offY: (h - drawnH) * 0.5 };
}

/**
 * The statue rises out of the dark as one piece: it settles from slightly
 * close while a single band of light crosses the stone along the line of the
 * prism's beam, as if the light that opened the film has reached it.
 */
export function StatueReveal({ mobile, onVisor }: { mobile: boolean; onVisor: (x: number, y: number) => void }) {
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
      onVisor(vx, vy);
    };
    measure();
    el.querySelector('img')?.decode?.().catch(() => {});
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [posX, onVisor]);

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

const CALLOUTS = [
  { id: 'c3', n: '03', title: 'SELLS LIKE A SYSTEM', body: 'Funnels · Web · Ads · Automation', style: { left: '62.5%', top: '10.6%' } },
  { id: 'c1', n: '01', title: 'LOOKS LIKE CINEMA', body: 'Identity · Film · Motion · Art direction', style: { right: '2.4%', top: '26.4%', maxWidth: 175 } },
  { id: 'c2', n: '02', title: 'SPEAKS LIKE STRATEGY', body: 'Positioning · Messaging · Content', style: { right: '2.4%', bottom: '12.5vh', textAlign: 'right' as const }, dark: true },
];

/** Leader lines draw from the statue to each label, then the labels decode. */
export function StatueCallouts() {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      tl.fromTo('.hud-ring', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.18, ease: 'back.out(2)', stagger: 0.1 }, 0)
        .fromTo('.hud-line', { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 0.32, ease: 'power2.inOut', stagger: 0.12 }, 0.08);
      gsap.utils.toArray<HTMLElement>('.hud-label', el).forEach((label, i) => {
        const at = 0.34 + i * 0.12;
        tl.fromTo(label, { opacity: 0 }, { opacity: 1, duration: 0.05 }, at);
        label.querySelectorAll<HTMLElement>('[data-text]').forEach((line, j) => {
          tl.fromTo(
            line,
            { scrambleText: { text: ' ', chars: 'upperCase' } },
            { scrambleText: { text: line.dataset.text!, chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ·/', speed: 0.6 }, duration: 0.3, ease: 'none' },
            at + j * 0.04
          );
        });
      });
      const set = (g: number) => tl.progress(phase(g, ANNOTATE[0], ANNOTATE[1]));
      set(playhead.get());
      return playhead.on('change', set);
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={root} className="hud" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="none" className="hud-svg">
        <polyline className="hud-line" points="702,196 810,118 892,118" />
        <circle className="hud-ring" cx="702" cy="196" r="7" />
        <circle className="hud-dot" cx="702" cy="196" r="2.8" />
        <polyline className="hud-line" points="1084,322 1172,258 1252,258" />
        <circle className="hud-ring" cx="1084" cy="322" r="6" />
        <circle className="hud-dot" cx="1084" cy="322" r="2.5" />
      </svg>
      {CALLOUTS.map((c) => (
        <div key={c.id} className={`hud-label${c.dark ? ' hud-label--dark' : ''}`} style={c.style}>
          <div className="hud-label__n" data-text={c.n}>
            {c.n}
          </div>
          <div className="hud-label__title" data-text={c.title}>
            {c.title}
          </div>
          <div className="hud-label__body" data-text={c.body}>
            {c.body}
          </div>
        </div>
      ))}
    </div>
  );
}
