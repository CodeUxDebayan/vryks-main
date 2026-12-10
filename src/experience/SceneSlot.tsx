import { useEffect, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { motion, useTransform } from 'motion/react';
import { playhead, prefersReducedMotion } from './stage';
import type { SceneDef, SceneId } from './scenes';
import { MORPH_CLIP_ID, transitionInto, transitionOutOf, type TransitionDef } from './transitions';
import { phase } from '../lib/math';

/** Mount this far ahead of a scene's window so heavy setup lands under the cut. */
const PRELOAD = 0.014;
/** Local progress resolution. Finer steps than this are invisible but cost renders. */
const STEPS = 2400;

const easeIn = (t: number) => t * t * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const expoOut = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const power2InOut = gsap.parseEase('power2.inOut');
const elasticInOut = gsap.parseEase('elastic.inOut(1, 0.75)');

interface SlotState {
  local: number;
  shown: boolean;
  interactive: boolean;
}

/** Kinds where the outgoing scene stays opaque until the change completes. */
const HOLDS_OUTGOING = new Set(['crt', 'morph', 'zoom', 'journey', 'fade', 'vertical', 'elastic']);

function exitEnd(scene: SceneDef, out?: TransitionDef) {
  const fade = scene.exit?.[1] ?? Infinity;
  return out && HOLDS_OUTGOING.has(out.kind) ? Math.max(out.window[1], scene.exit?.[1] ?? 0) : fade;
}

function exitOpacity(scene: SceneDef, out: TransitionDef | undefined, g: number) {
  if (out && HOLDS_OUTGOING.has(out.kind)) {
    const [w0, w1] = out.window;
    // A zoom fades as it reaches the lens; a journey's dark has covered it by a third;
    // vertical scrolls out without fading; CRT, morph, elastic and fade are hidden by the next scene.
    if (out.kind === 'zoom') return 1 - phase(g, w0 + (w1 - w0) * 0.35, w1 - (w1 - w0) * 0.1);
    if (out.kind === 'journey') return 1 - phase(g, w0 + (w1 - w0) * 0.2, w0 + (w1 - w0) * 0.3);
    if (out.kind === 'vertical') return g >= w1 ? 0 : 1;
    if (out.kind === 'elastic') return g >= w0 + (w1 - w0) * 0.45 ? 0 : 1;
    return g >= w1 ? 0 : 1;
  }
  return scene.exit ? 1 - phase(g, scene.exit[0], scene.exit[1]) : 1;
}

/** Unmount only this far before the mount point, so resting right on it never remounts the scene. */
const HYSTERESIS = 0.003;
const mountStart = (scene: SceneDef, into?: TransitionDef) => Math.min(scene.enter[0], into?.window[0] ?? scene.enter[0]) - PRELOAD;

function measure(scene: SceneDef, g: number, into?: TransitionDef, out?: TransitionDef): SlotState | null {
  const [a, b] = scene.enter;
  const start = mountStart(scene, into);
  if (g < start || g >= exitEnd(scene, out) || exitOpacity(scene, out, g) <= 0.01) return null;
  const local = Math.round(phase(g, a, b) * (scene.localMax ?? 1) * STEPS) / STEPS;
  // A morph shows the incoming scene through its window before the scene's own clock starts.
  const inMorph = into?.kind === 'morph' && g > into.window[0];
  return {
    local,
    shown: local > 0.01 || inMorph,
    interactive: local > 0.08 && exitOpacity(scene, out, g) > 0.2,
  };
}

const same = (x: SlotState | null, y: SlotState | null) =>
  x === y || (!!x && !!y && x.local === y.local && x.shown === y.shown && x.interactive === y.interactive);

/** [scaleX, scaleY] for a scene at playhead g, given the changes into and out of it. */
function cameraScale(scene: SceneDef, g: number, into?: TransitionDef, out?: TransitionDef): [number, number] {
  if (scene.id === 'faq' || scene.id === 'contact') return [1, 1];
  if (out && g > out.window[0]) {
    const [w0, w1] = out.window;
    if (out.kind === 'vertical' || out.kind === 'elastic') return [1, 1];
    if (out.kind === 'zoom') {
      const s = 1 + easeIn(phase(g, w0, w1)) * 2.4;
      return [s, s];
    }
    if (out.kind === 'journey') {
      // The camera leans forward as the dark comes down.
      const s = 1 + easeInOut(phase(g, w0, w0 + (w1 - w0) * 0.3)) * 0.06;
      return [s, s];
    }
    if (out.kind === 'crt') {
      // Collapse to a horizontal line, then the line shrinks to a point.
      const t = phase(g, w0, (w0 + w1) / 2);
      const sy = t < 0.6 ? 1 - easeIn(t / 0.6) * 0.994 : 0.006;
      const sx = t < 0.6 ? 1 : 1 - easeIn((t - 0.6) / 0.4) * 0.995;
      return [sx, sy];
    }
  }
  if (into && g < into.window[1] + 0.002) {
    const [w0, w1] = into.window;
    if (into.kind === 'vertical' || into.kind === 'elastic') return [1, 1];
    if (into.kind === 'zoom') {
      const s = 0.78 + 0.22 * expoOut(phase(g, w0 + (w1 - w0) * 0.4, w1));
      return [s, s];
    }
    if (into.kind === 'journey') {
      const s = 0.9 + 0.1 * expoOut(phase(g, w0 + (w1 - w0) * 0.35, w1));
      return [s, s];
    }
    // The manifesto only fades in: no movement of any kind.
    if (into.kind === 'fade' && scene.id === 'manifesto') return [1, 1];
    if (into.kind === 'fade') {
      // A breath of scale as it settles, nothing more.
      const s = 1.03 - 0.03 * easeOut(phase(g, w0, w1));
      return [s, s];
    }
    if (into.kind === 'crt') {
      // Boot: a point becomes a line, then the line opens into the picture.
      const t = phase(g, (w0 + w1) / 2, w1);
      const sx = t < 0.4 ? 0.005 + easeOut(t / 0.4) * 0.995 : 1;
      const sy = t < 0.4 ? 0.006 : 0.006 + expoOut((t - 0.4) / 0.6) * 0.994;
      return [sx, sy];
    }
  }
  // Default camera: arrive slightly pushed in and settle, leave drifting toward the lens.
  const [a, b] = scene.enter;
  const arrive = 1 - phase(g, a, a + (b - a) * 0.16);
  const leave = scene.exit ? phase(g, scene.exit[0], scene.exit[1]) : 0;
  const s = 1 + arrive * arrive * 0.045 + leave * leave * 0.06;
  return [s, s];
}

function verticalOffset(g: number, into?: TransitionDef, out?: TransitionDef): string {
  if (out?.kind === 'vertical' && g > out.window[0]) {
    const e = power2InOut(phase(g, out.window[0], out.window[1]));
    return `${(-e * 100).toFixed(3)}vh`;
  }
  if (into?.kind === 'elastic' && g < into.window[1] + 0.002) {
    const e = elasticInOut(phase(g, into.window[0], into.window[1]));
    return `${((1 - e) * 100).toFixed(3)}vh`;
  }
  return '0vh';
}

export function SceneSlot({
  scene,
  z,
  children,
}: {
  scene: SceneDef;
  z: number;
  children: (progress: number) => ReactNode;
}) {
  const into = transitionInto(scene.id as SceneId);
  const out = transitionOutOf(scene.id as SceneId);
  const [state, setState] = useState(() => measure(scene, playhead.get(), into, out));

  useEffect(
    () =>
      playhead.on('change', (g) => {
        const measured = measure(scene, g, into, out);
        setState((prev) => {
          // Already mounted and only just before the mount point: stay mounted, hidden.
          const start = mountStart(scene, into);
          const next = !measured && prev && g < start && g >= start - HYSTERESIS ? { local: 0, shown: false, interactive: false } : measured;
          return same(prev, next) ? prev : next;
        });
      }),
    [scene, into, out]
  );

  const still = prefersReducedMotion();
  const opacity = useTransform(playhead, (g) => {
    const leaving = exitOpacity(scene, out, g);
    if (!still && into?.kind === 'zoom') {
      const [w0, w1] = into.window;
      return leaving * phase(g, w0 + (w1 - w0) * 0.4, w0 + (w1 - w0) * 0.75);
    }
    if (!still && into?.kind === 'journey') {
      const [w0, w1] = into.window;
      return leaving * easeInOut(phase(g, w0 + (w1 - w0) * 0.35, w0 + (w1 - w0) * 0.72));
    }
    if (!still && into?.kind === 'shutter') {
      // Never show through the closing leaves: appear the instant they are shut (TitleCard's gate ends at 0.46).
      const shut = into.window[0] + (into.window[1] - into.window[0]) * 0.46;
      if (g < shut) return 0;
    }
    if (!still && into?.kind === 'fade') return leaving * easeInOut(phase(g, into.window[0], into.window[1]));
    if (!still && into?.kind === 'vertical') return leaving * power2InOut(phase(g, into.window[0], into.window[1]));
    if (!still && into?.kind === 'elastic') return leaving * phase(g, into.window[0], into.window[0] + (into.window[1] - into.window[0]) * 0.25);
    if (!still && into?.kind === 'crt' && g < (into.window[0] + into.window[1]) / 2) return 0;
    return leaving;
  });
  const y = useTransform(playhead, (g) => (still ? '0vh' : verticalOffset(g, into, out)));
  const scaleX = useTransform(playhead, (g) => (still ? 1 : cameraScale(scene, g, into, out)[0]));
  const scaleY = useTransform(playhead, (g) => (still ? 1 : cameraScale(scene, g, into, out)[1]));
  const clipPath = useTransform(playhead, (g) =>
    !still && into?.kind === 'morph' && g > into.window[0] && g < into.window[1] ? `url(#${MORPH_CLIP_ID})` : 'none'
  );

  const slotZ = useTransform(playhead, (g) => (out?.kind === 'vertical' && g > out.window[0] && g < out.window[1] ? z + 2 : z));

  if (!state) return null;

  return (
    <motion.section
      aria-label={scene.title}
      data-scene={scene.id}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: slotZ,
        opacity,
        y,
        scaleX,
        scaleY,
        clipPath,
        transformOrigin: out?.kind === 'zoom' && out.origin ? out.origin : '50% 50%',
        visibility: state.shown ? 'visible' : 'hidden',
        pointerEvents: state.interactive ? 'auto' : 'none',
      }}
    >
      {children(state.local)}
    </motion.section>
  );
}
