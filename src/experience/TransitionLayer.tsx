import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import { SCENES, sceneById, type SceneDef } from './scenes';
import { GLYPHS } from './glyphs';
import { MORPH_CLIP_ID, TRANSITIONS, activeTransition, type MorphShape, type TransitionDef } from './transitions';
import { playhead, prefersReducedMotion, registerCutHandler, startScroll, stopScroll } from './stage';
import { DissolveCurtain } from '../gl/DissolveCurtain';
import { phase } from '../lib/math';

gsap.registerPlugin(MorphSVGPlugin, DrawSVGPlugin, SplitText, CustomEase);
// Shutters snap shut late and open fast, like a film gate.
CustomEase.create('vryks.gate', 'M0,0 C0.55,0 0.18,1 1,1');
CustomEase.create('vryks.morph', 'M0,0 C0.3,0 0.08,1 1,1');
// A long, even in-out: the route leaves slowly, travels, and settles onto its mark.
CustomEase.create('vryks.travel', 'M0,0 C0.7,0 0.18,1 1,1');

/** Scrubs a paused timeline from the playhead across a window; returns the unsubscribe. */
function scrub(tl: gsap.core.Timeline, [w0, w1]: [number, number]) {
  const set = (g: number) => tl.progress(phase(g, w0, w1));
  set(playhead.get());
  return playhead.on('change', set);
}

/* ─── Shutter, iris and dip: title cards ─────────────────────────────── */

type CardStyle = 'letterbox' | 'doors' | 'iris' | 'dip';

interface Card {
  from: SceneDef;
  to: SceneDef;
  style: CardStyle;
  window: [number, number];
}

function TitleCard({ card, onReady }: { card: Card; onReady?: (tl: gsap.core.Timeline) => void }) {
  const root = useRef<HTMLDivElement>(null);
  // Held in a ref so a parent re-render mid-jump never rebuilds the timeline.
  const ready = useRef(onReady);
  useLayoutEffect(() => {
    ready.current = onReady;
  });
  const timed = !!onReady;

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
      const gate = { ease: 'vryks.gate', duration: 0.46 };
      const reopen = { ease: 'expo.inOut', duration: 0.42 };

      if (card.style === 'iris') {
        tl.fromTo(q('.cut-iris'), { scale: 1 }, { scale: 0, ...gate }, 0).to(q('.cut-iris'), { scale: 1, ...reopen }, 0.58);
      } else if (card.style === 'dip') {
        tl.fromTo(q('.cut-dip'), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.in' }, 0).to(
          q('.cut-dip'),
          { opacity: 0, duration: 0.38, ease: 'power2.out' },
          0.62
        );
      } else {
        const axis = card.style === 'doors' ? 'scaleX' : 'scaleY';
        tl.fromTo(q('.cut-leaf'), { [axis]: 0 }, { [axis]: 1, ...gate }, 0).to(q('.cut-leaf'), { [axis]: 0, ...reopen }, 0.58);
      }

      const path = q('.cut-glyph path')[0];
      tl.fromTo(path, { drawSVG: '50% 50%' }, { drawSVG: '0% 100%', duration: 0.3, ease: 'power3.out' }, 0.16)
        .to(path, { morphSVG: GLYPHS[card.to.glyph], duration: 0.3, ease: 'vryks.morph' }, 0.4)
        .to(q('.cut-glyph'), { scale: 1.6, opacity: 0, duration: 0.26, ease: 'power2.in' }, 0.7);

      const split = SplitText.create(q('.cut-title')[0], { type: 'chars,words', mask: 'chars' });
      tl.fromTo(split.chars, { yPercent: 115, rotate: 7 }, { yPercent: 0, rotate: 0, stagger: 0.009, duration: 0.2, ease: 'expo.out' }, 0.3)
        .to(split.chars, { yPercent: -115, rotate: -5, stagger: 0.006, duration: 0.16, ease: 'expo.in' }, 0.66);
      tl.fromTo(q('.cut-index'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.14, ease: 'power2.out' }, 0.32).to(
        q('.cut-index'),
        { opacity: 0, y: -10, duration: 0.12 },
        0.68
      );
      tl.fromTo(q('.cut-hairline'), { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: 'expo.out' }, 0.34).to(
        q('.cut-hairline'),
        { scaleX: 0, transformOrigin: '100% 50%', duration: 0.18, ease: 'expo.in' },
        0.66
      );

      if (timed) ready.current?.(tl);
      else return scrub(tl, card.window);
    }, el);
    return () => ctx.revert();
  }, [card, timed]);

  const leaf = card.style === 'doors' ? 'doors' : 'letterbox';
  return (
    <div ref={root} className="vryks-cut" aria-hidden="true">
      {card.style === 'iris' && <div className="cut-iris" />}
      {card.style === 'dip' && <div className="cut-dip" />}
      {(card.style === 'letterbox' || card.style === 'doors') && (
        <>
          <div className={`cut-leaf cut-leaf--${leaf}-a`} />
          <div className={`cut-leaf cut-leaf--${leaf}-b`} />
        </>
      )}
      <div className="vryks-cut__card">
        <svg className="cut-glyph" viewBox="0 0 100 100">
          <path d={GLYPHS[card.from.glyph]} />
        </svg>
        <div className="cut-index">CH. {card.to.index}</div>
        <div className="cut-title">{card.to.title}</div>
        <div className="cut-hairline" />
      </div>
    </div>
  );
}

/* ─── Tiles: the frame breaks apart and clears onto the next scene ───── */

function TileDissolve({ t }: { t: TransitionDef }) {
  const root = useRef<HTMLDivElement>(null);
  const [cols, rows] = useMemo(() => (window.innerWidth < 768 ? [7, 13] : [16, 9]), []);
  // A few tiles print in the accent, seeded so the pattern is the same every pass.
  const lime = useMemo(() => Array.from({ length: cols * rows }, (_, i) => ((Math.sin(i * 91.7 + 3.1) * 43758.5453) % 1 + 1) % 1 < 0.015), [cols, rows]);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const tiles = gsap.utils.toArray<HTMLElement>('.tile', el);
      const tl = gsap.timeline({ paused: true });
      tl.fromTo(tiles, { scale: 0 }, { scale: 1.02, duration: 0.3, ease: 'power3.out', stagger: { amount: 0.2, from: 'random' } }, 0)
        .to(tiles, { scale: 0, duration: 0.3, ease: 'power3.in', stagger: { amount: 0.2, from: 'random' } }, 0.5);
      return scrub(tl, t.window);
    }, el);
    return () => ctx.revert();
  }, [t]);

  return (
    <div ref={root} className="vryks-cut vryks-tiles" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}>
      {lime.map((accent, i) => (
        <div key={i} className="tile" data-accent={accent || undefined} />
      ))}
    </div>
  );
}

/* ─── Dissolve: halftone or burn, drawn in one shader ────────────────── */

function Dissolve({ t }: { t: TransitionDef }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!host.current) return;
    // A fresh canvas per mount: a released WebGL context can never be reused.
    const canvas = document.createElement('canvas');
    canvas.className = 'vryks-dissolve';
    host.current.appendChild(canvas);
    let curtain: DissolveCurtain;
    try {
      curtain = new DissolveCurtain(canvas, t.pattern ?? 'halftone');
    } catch {
      canvas.remove();
      return;
    }
    // Ease the scrub so the ink accelerates into the cover and lets go softly.
    const ease = gsap.parseEase('power2.inOut');
    const draw = (g: number) => curtain.render(ease(phase(g, t.window[0], t.window[1])));
    draw(playhead.get());
    const off = playhead.on('change', draw);
    return () => {
      off();
      curtain.destroy();
      canvas.remove();
    };
  }, [t]);
  return <div ref={host} className="vryks-cut" aria-hidden="true" />;
}

/* ─── Morph: the next scene through a growing shape ──────────────────── */

/**
 * Window shapes. Each grows around `origin` (glyph units) until the part of it
 * within `reach` of that point covers the whole frame; the V grows from low in
 * its stem, because the middle of a V is empty.
 */
const MORPH_SHAPES: Record<MorphShape, { d: string; origin: [number, number]; reach: number }> = {
  keycap: { d: GLYPHS.keycap, origin: [50, 50], reach: 22 },
  circle: { d: GLYPHS.call, origin: [50, 50], reach: 25 },
  vmark: { d: 'M18,22 L36,22 L50,54 L64,22 L82,22 L50,84 Z', origin: [50, 72], reach: 6 },
};
const FULL_FRAME = 'M-0.04,-0.04 L1.04,-0.04 L1.04,1.04 L-0.04,1.04 Z';
const SHAPE_SIZE = 0.2;

/** Glyph units (0..100) to the scene's bounding box, centred, at SHAPE_SIZE of the short side. */
function toBox(x: number, y: number) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const k = Math.min(w, h) * SHAPE_SIZE;
  return [0.5 + (((x - 50) / 100) * k) / w, 0.5 + (((y - 50) / 100) * k) / h];
}

function glyphToBox(d: string) {
  const nums = d.match(/-?\d*\.?\d+/g)!.map(Number);
  let i = 0;
  return d.replace(/-?\d*\.?\d+/g, () => {
    const [bx, by] = toBox(nums[i - (i % 2)], nums[i - (i % 2) + 1]);
    const out = i % 2 === 0 ? bx : by;
    i += 1;
    return out.toFixed(4);
  });
}

function MorphWindow({ t }: { t: TransitionDef }) {
  const root = useRef<SVGSVGElement>(null);
  const shape = MORPH_SHAPES[t.shape ?? 'circle'];
  const start = useMemo(() => glyphToBox(shape.d), [shape]);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const clip = el.querySelector<SVGPathElement>('.morph-clip')!;
      const line = el.querySelector<SVGPathElement>('.morph-line')!;
      const [ox, oy] = toBox(shape.origin[0], shape.origin[1]);
      // Scale at which the shape's solid core reaches every corner of the frame.
      const halfDiagonal = Math.hypot(window.innerWidth, window.innerHeight) / 2;
      const core = (shape.reach / 100) * Math.min(window.innerWidth, window.innerHeight) * SHAPE_SIZE;
      const cover = (halfDiagonal / core) * 1.15;
      const tl = gsap.timeline({ paused: true });
      // The outline draws first, already a small window onto the next scene...
      tl.fromTo(line, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 0.28, ease: 'power2.inOut' }, 0)
        // ...then the window rushes toward the lens until it is the whole frame.
        .fromTo(
          [clip, line],
          { scale: 1, svgOrigin: `${ox} ${oy}` },
          { scale: cover, svgOrigin: `${ox} ${oy}`, duration: 0.64, ease: 'power3.in' },
          0.3
        )
        .to(line, { opacity: 0, duration: 0.14, ease: 'power1.in' }, 0.74);
      return scrub(tl, t.window);
    }, el);
    return () => ctx.revert();
  }, [t, start, shape]);

  return (
    <svg ref={root} className="vryks-cut vryks-morph" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <clipPath id={MORPH_CLIP_ID} clipPathUnits="objectBoundingBox">
          <path className="morph-clip" d={start} />
        </clipPath>
      </defs>
      <path className="morph-line" d={start} />
    </svg>
  );
}

/* ─── CRT: the picture collapses to a line, then the next one boots ──── */

function CrtLine({ t }: { t: TransitionDef }) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const line = el.querySelector('.crt-line');
      const dot = el.querySelector('.crt-dot');
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
      tl.fromTo(line, { opacity: 0, scaleX: 1 }, { opacity: 1, duration: 0.06 }, 0.26)
        .to(line, { scaleX: 0.002, duration: 0.2, ease: 'power3.in' }, 0.3)
        .fromTo(dot, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.05 }, 0.46)
        .to(dot, { opacity: 0, scale: 0.2, duration: 0.08 }, 0.52)
        .to(line, { scaleX: 1, duration: 0.12, ease: 'power3.out' }, 0.52)
        .to(line, { opacity: 0, duration: 0.1 }, 0.66);
      return scrub(tl, t.window);
    }, el);
    return () => ctx.revert();
  }, [t]);
  return (
    <div ref={root} className="vryks-cut vryks-crt" aria-hidden="true">
      <div className="crt-line" />
      <div className="crt-dot" />
    </div>
  );
}

/* ─── Zoom: the lens darkens at the edges as the camera pushes through ─ */

function ZoomVignette({ t }: { t: TransitionDef }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const set = (g: number) => {
      const p = phase(g, t.window[0], t.window[1]);
      el.style.opacity = String(Math.sin(p * Math.PI) * 0.9);
    };
    set(playhead.get());
    return playhead.on('change', set);
  }, [t]);
  return <div ref={root} className="vryks-cut vryks-zoom" aria-hidden="true" />;
}

/* ─── Journey: a route crosses the dark into the next vanishing point ─ */

const ROUTE = 'M-60,690 C260,700 360,300 660,320 C860,334 900,440 800,450';
const FRAMES = 7;

function JourneyRoute({ t }: { t: TransitionDef }) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      const route = el.querySelector<SVGPathElement>('.jr-route')!;
      const dot = el.querySelector<SVGCircleElement>('.jr-dot')!;
      const length = route.getTotalLength();
      const head = { t: 0 };
      const place = () => {
        const pt = route.getPointAtLength(head.t * length);
        dot.setAttribute('cx', pt.x.toFixed(1));
        dot.setAttribute('cy', pt.y.toFixed(1));
      };
      place();
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
      tl.fromTo(q('.jr-dark'), { opacity: 0 }, { opacity: 1, duration: 0.26, ease: 'power2.inOut' }, 0)
        .fromTo(route, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 0.44, ease: 'vryks.travel' }, 0.1)
        .to(head, { t: 1, duration: 0.44, ease: 'vryks.travel', onUpdate: place }, 0.1)
        .fromTo(dot, { opacity: 0 }, { opacity: 1, duration: 0.06, ease: 'power2.out' }, 0.1)
        .fromTo(q('.jr-caption'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.16, ease: 'expo.out' }, 0.2)
        .to(q('.jr-caption'), { opacity: 0, y: -10, duration: 0.1, ease: 'power2.in' }, 0.58)
        .to([route, dot], { opacity: 0, duration: 0.1, ease: 'power2.in' }, 0.56)
        .to(q('.jr-dark'), { opacity: 0, duration: 0.3, ease: 'power2.inOut' }, 0.64);
      // The route arrives and the frames of the tunnel rush past it, accelerating.
      q('.jr-frame').forEach((frame, i) => {
        const at = 0.46 + i * 0.045;
        tl.fromTo(frame, { scale: 0.04, svgOrigin: '800 450' }, { scale: 9, svgOrigin: '800 450', duration: 0.42, ease: 'power3.in' }, at)
          .fromTo(frame, { opacity: 0 }, { opacity: 1, duration: 0.1, ease: 'power1.out' }, at)
          .to(frame, { opacity: 0, duration: 0.14, ease: 'power1.in' }, at + 0.26);
      });
      return scrub(tl, t.window);
    }, el);
    return () => ctx.revert();
  }, [t]);
  return (
    <div ref={root} className="vryks-cut vryks-journey" aria-hidden="true">
      <div className="jr-dark" />
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        {Array.from({ length: FRAMES }, (_, i) => (
          <rect key={i} className="jr-frame" x={720} y={405} width={160} height={90} rx={4} />
        ))}
        <path className="jr-route" d={ROUTE} />
        <circle className="jr-dot" r={6} />
      </svg>
      <p className="jr-caption">
        <span>07</span> Session <i>→</i> Selected work <span>08</span>
      </p>
    </div>
  );
}

/* ─── The layer ──────────────────────────────────────────────────────── */

function Overlay({ t }: { t: TransitionDef }) {
  switch (t.kind) {
    case 'shutter':
    case 'dip':
      return (
        <TitleCard
          card={{ from: sceneById(t.from), to: sceneById(t.to), style: t.kind === 'dip' ? 'dip' : t.shutter ?? 'letterbox', window: t.window }}
        />
      );
    case 'tiles':
      return <TileDissolve t={t} />;
    case 'dissolve':
      return <Dissolve t={t} />;
    case 'morph':
      return <MorphWindow t={t} />;
    case 'crt':
      return <CrtLine t={t} />;
    case 'zoom':
      return <ZoomVignette t={t} />;
    case 'journey':
      return <JourneyRoute t={t} />;
  }
}

export function TransitionLayer() {
  const [active, setActive] = useState<TransitionDef | null>(null);
  const [jump, setJump] = useState<{ card: Card; swap: () => void; key: number } | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const pick = (g: number) => {
      const next = activeTransition(g);
      setActive((prev) => (prev === next ? prev : next));
    };
    pick(playhead.get());
    return playhead.on('change', pick);
  }, []);

  // Long nav jumps: close on wherever we are, swap the track underneath, open on the target.
  useEffect(
    () =>
      registerCutHandler((target, swap) => {
        const g = playhead.get();
        const here = SCENES.find((s) => g >= s.span[0] && g < s.span[1]) ?? SCENES[0];
        setJump({ card: { from: here, to: target, style: 'letterbox', window: [0, 1] }, swap, key: Date.now() });
      }),
    []
  );

  const runJump = (tl: gsap.core.Timeline) => {
    if (!jump) return;
    stopScroll();
    tl.progress(0);
    gsap
      .timeline({
        onComplete: () => {
          startScroll();
          setJump(null);
        },
      })
      .add(tl.tweenFromTo(0, 0.52, { duration: 0.75, ease: 'power1.inOut' }))
      .call(() => jump.swap())
      // Give freshly mounted scenes two frames to lay out before the reveal.
      .to({}, { duration: 0.12 })
      .add(tl.tweenFromTo(0.52, 1, { duration: 0.85, ease: 'power1.inOut' }));
  };

  return (
    <>
      {/* The morph clip must exist before a scene references it, even between morphs. */}
      {!active?.kind.includes('morph') && (
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          <defs>
            <clipPath id={MORPH_CLIP_ID} clipPathUnits="objectBoundingBox">
              <path d={FULL_FRAME} />
            </clipPath>
          </defs>
        </svg>
      )}
      {active && !jump && <Overlay key={TRANSITIONS.indexOf(active)} t={active} />}
      {jump && <TitleCard key={jump.key} card={jump.card} onReady={runJump} />}
    </>
  );
}
