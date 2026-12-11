import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { startScroll, stopScroll } from '../experience/stage';

const CRITICAL_IMAGES = ['/hero-bg.webp', '/v-icon.png', '/door.webp'];
/** Fetched and decoded behind the hero so later scenes never pop in empty. */
const TT_BG = typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches ? '/testimonials-bg-m.webp' : '/testimonials-bg.webp';
const WARM_IMAGES = [TT_BG, '/testimonials-grain.png', '/pillar-marketing.webp', '/pillar-technology.webp', '/pillar-design.webp', '/pillar-production.webp', '/why-choose-us.webp', '/why-choose-us-car.webp', '/pricing-bg.webp', '/meadow-dark.webp'];

const warm = () =>
  WARM_IMAGES.forEach((src) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    img.decode?.().catch(() => {});
  });
const MIN_MS = 2200;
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
  return Promise.race([Promise.all(jobs), new Promise((r) => setTimeout(r, MAX_MS))]).then(warm);
}

/**
 * Opening: a boot screen. The V sits alone on black over a thin progress bar
 * that fills as real assets load; when it is full the V and the bar fade
 * together and the screen lifts onto the wordmark. It is only fades, so it
 * plays even when the visitor prefers reduced motion.
 */
export function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    stopScroll();
    const q = gsap.utils.selector(el);
    const fill = q('.boot__fill');
    const started = performance.now();
    let loaded = 0;
    // The bar never runs ahead of the clock, so even a cached visit sees it
    // travel across instead of snapping full.
    const crawl = () => {
      const clock = Math.min(1, (performance.now() - started) / MIN_MS);
      const target = Math.min(loaded, clock * clock * (3 - 2 * clock));
      gsap.set(fill, { scaleX: Math.max(Number(gsap.getProperty(fill[0], 'scaleX')) || 0, target) });
    };

    const ctx = gsap.context(() => {
      gsap.fromTo(q('.boot__bar'), { opacity: 0 }, { opacity: 1, duration: 0.5, delay: 0.5, ease: 'power2.out' });
      gsap.ticker.add(crawl);
      preload((p) => (loaded = p)).then(() => {
        loaded = 1;
        const wait = Math.max(0, MIN_MS - (performance.now() - started)) / 1000;
        gsap
          .timeline({ delay: wait })
          .call(() => gsap.ticker.remove(crawl))
          .to(fill, { scaleX: 1, duration: 0.35, ease: 'power2.out' })
          .to(q('.boot'), { opacity: 0, duration: 0.5, ease: 'power2.in' }, '+=0.25')
          .to(el, { opacity: 0, duration: 0.6, ease: 'power2.inOut' }, '-=0.1')
          .call(() => {
            startScroll();
            onDone();
          }, undefined, '-=0.35')
          .set(el, { display: 'none' });
      });
    }, el);
    return () => {
      gsap.ticker.remove(crawl);
      ctx.revert();
    };
    // onDone is stable for the lifetime of the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={root} className="vryks-preloader" role="status" aria-label="Loading VRYKS">
      <div className="boot">
        <img className="boot__logo" src="/v-icon.png" alt="" draggable={false} />
        <span className="boot__bar" aria-hidden="true">
          <span className="boot__fill" />
        </span>
      </div>
    </div>
  );
}
