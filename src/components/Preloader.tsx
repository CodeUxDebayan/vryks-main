import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { GLYPHS } from '../experience/glyphs';
import { prefersReducedMotion, startScroll, stopScroll } from '../experience/stage';

gsap.registerPlugin(DrawSVGPlugin);

const CRITICAL_IMAGES = ['/hero-bg.webp', '/v-icon.png'];
const MIN_MS = 1100;
const MAX_MS = 4000;

function preload(onProgress: (p: number) => void) {
  const jobs: Promise<unknown>[] = [
    ...CRITICAL_IMAGES.map(
      (src) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = img.onerror = resolve;
          img.src = src;
        })
    ),
    document.fonts.ready,
  ];
  let done = 0;
  jobs.forEach((j) => j.then(() => onProgress(++done / jobs.length)));
  return Promise.race([Promise.all(jobs), new Promise((r) => setTimeout(r, MAX_MS))]);
}

/** Opening title: counts real asset loading, draws the V, then lifts like a curtain. */
export function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.style.display = 'none';
      onDone();
      return;
    }
    stopScroll();
    const q = gsap.utils.selector(el);
    const count = { v: 0 };
    const counter = q('.preloader__count')[0] as HTMLElement;
    const render = () => (counter.textContent = String(Math.round(count.v)).padStart(3, '0'));
    const started = performance.now();

    const ctx = gsap.context(() => {
      gsap.fromTo(q('.preloader__v'), { drawSVG: '50% 50%' }, { drawSVG: '0% 100%', duration: 1.1, ease: 'expo.inOut' });
      preload((p) => gsap.to(count, { v: p * 100, duration: 0.5, ease: 'power2.out', onUpdate: render, overwrite: true })).then(() => {
        const wait = Math.max(0, MIN_MS - (performance.now() - started)) / 1000;
        gsap
          .timeline({ delay: wait })
          .to(count, { v: 100, duration: 0.35, ease: 'power2.out', onUpdate: render })
          .to(q('.preloader__mark'), { yPercent: -40, opacity: 0, duration: 0.6, ease: 'expo.in' }, '+=0.05')
          .call(() => {
            startScroll();
            onDone();
          })
          .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.05, ease: 'expo.inOut' }, '<-0.1')
          .set(el, { display: 'none' });
      });
    }, el);
    return () => ctx.revert();
    // onDone is stable for the lifetime of the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={root} className="vryks-preloader" role="status" aria-label="Loading VRYKS">
      <div className="preloader__mark">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <path className="preloader__v" d={GLYPHS.mark} />
        </svg>
        <span className="preloader__count">000</span>
      </div>
    </div>
  );
}
