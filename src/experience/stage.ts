import Lenis from 'lenis';
import gsap from 'gsap';
import { motionValue } from 'motion/react';
import { STRETCH, sceneAt, type SceneDef } from './scenes';

/**
 * Authored time (what every scene is written in) against scroll fraction.
 * Stretched spans take proportionally more scroll; everything else is linear.
 */
const KNOTS = (() => {
  const authored = [0, ...STRETCH.flatMap((s) => [s.from, s.to]), 1];
  const weights = authored.slice(1).map((a, i) => {
    const s = STRETCH.find((x) => x.from === authored[i] && x.to === a);
    return (a - authored[i]) * (s ? s.factor : 1);
  });
  const total = weights.reduce((x, y) => x + y, 0);
  const scroll = [0];
  weights.forEach((w) => scroll.push(scroll[scroll.length - 1] + w / total));
  return { authored, scroll };
})();

const lerpKnots = (v: number, from: number[], to: number[]) => {
  for (let i = 1; i < from.length; i++) {
    if (v <= from[i]) return to[i - 1] + ((v - from[i - 1]) / Math.max(1e-9, from[i] - from[i - 1])) * (to[i] - to[i - 1]);
  }
  return to[to.length - 1];
};
/** Scroll fraction to authored time. */
export const toAuthored = (r: number) => lerpKnots(r, KNOTS.scroll, KNOTS.authored);
/** Authored time to scroll fraction. */
export const toScroll = (a: number) => lerpKnots(a, KNOTS.authored, KNOTS.scroll);

// Dev only: lets QA scripts aim at authored moments rather than raw scroll.
if (import.meta.env.DEV && typeof window !== 'undefined') (window as unknown as { __vryksToScroll: typeof toScroll }).__vryksToScroll = toScroll;

/**
 * Global playhead for the whole film, 0..1 across the scroll track.
 * Components subscribe to it directly instead of receiving it through React
 * state, so scrolling never re-renders the page shell.
 */
export const playhead = motionValue(0);

/** Jumps further than this get a covered cut instead of a long scroll. */
const CUT_DISTANCE = 0.08;

let lenis: Lenis | null = null;
let track: HTMLElement | null = null;
let cutHandler: ((scene: SceneDef, swap: () => void) => void) | null = null;

const trackLength = () => (track ? track.scrollHeight - window.innerHeight : 1);

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Boots smooth scrolling against the given track. Returns a teardown. */
/**
 * Resting points: when scrolling stops inside a zone, the page eases onto
 * its point. Used for the call, so the incoming call and the call window each
 * hold still instead of passing by mid-motion.
 */
const SNAPS: { zone: [number, number]; to: number }[] = [
  // Session: the incoming call with its Join pill.
  { zone: [0.537, 0.556], to: 0.5458 },
  // Session: the call window, fully built.
  { zone: [0.556, 0.577], to: 0.572 },
];
let snapping = false;

export function startStage(el: HTMLElement) {
  track = el;
  if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  const reduced = prefersReducedMotion();
  lenis = new Lenis({
    lerp: reduced ? 1 : 0.085,
    wheelMultiplier: 0.9,
    touchMultiplier: 1.4,
    syncTouch: false,
  });

  if (locked) lenis.stop();

  const sync = () => playhead.set(toAuthored(Math.min(1, Math.max(0, window.scrollY / Math.max(1, trackLength())))));
  let idle = 0;
  const settle = () => {
    if (snapping || !lenis || reduced) return;
    // Only a reader who has really stopped gets eased onto a point; a pause
    // mid-gesture (a trackpad's gaps, a slow device) must never grab the page.
    if (Math.abs(lenis.velocity) > 0.2) return;
    const g = playhead.get();
    const snap = SNAPS.find((x) => g >= x.zone[0] && g <= x.zone[1]);
    if (!snap || Math.abs(g - snap.to) < 0.0006) return;
    snapping = true;
    lenis.scrollTo(toScroll(snap.to) * trackLength(), {
      duration: 0.9,
      easing: (t) => 1 - (1 - t) ** 4,
      onComplete: () => (snapping = false),
    });
    window.setTimeout(() => (snapping = false), 1200);
  };
  lenis.on('scroll', () => {
    sync();
    window.clearTimeout(idle);
    idle = window.setTimeout(settle, 320);
  });
  sync();

  const tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  const onResize = () => sync();
  window.addEventListener('resize', onResize, { passive: true });

  return () => {
    gsap.ticker.remove(tick);
    window.removeEventListener('resize', onResize);
    lenis?.destroy();
    lenis = null;
    track = null;
  };
}

/** The chapter-cut layer registers here so jumps can be shot as cuts. */
export function registerCutHandler(handler: typeof cutHandler) {
  cutHandler = handler;
  return () => {
    if (cutHandler === handler) cutHandler = null;
  };
}

/** Moves the playhead to a point on the track. Short hops glide, long ones cut. */
export function jumpToScene(progress: number) {
  if (!lenis || !track) return;
  const target = toScroll(Math.min(1, Math.max(0, progress))) * trackLength();
  const distance = Math.abs(progress - playhead.get());

  // Any jump into another scene is a cut: the curtain closes here and opens
  // there, so the page never fast-forwards through the scenes in between.
  const crossesScenes = sceneAt(progress).id !== sceneAt(playhead.get()).id;
  if ((distance > CUT_DISTANCE || crossesScenes) && cutHandler) {
    cutHandler(sceneAt(progress), () => lenis?.scrollTo(target, { immediate: true, force: true }));
    return;
  }

  lenis.scrollTo(target, {
    duration: Math.min(1.6, 0.7 + distance * 12),
    easing: (t) => (t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2),
    force: true,
  });
}

/** Remembered so a lock requested before Lenis boots still applies. */
let locked = false;

export const stopScroll = () => {
  locked = true;
  lenis?.stop();
};
export const startScroll = () => {
  locked = false;
  lenis?.start();
};
