import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { playhead } from '../experience/stage';
import { SCENES, sceneAt } from '../experience/scenes';
import { GLYPHS } from '../experience/glyphs';
import { TRANSITIONS } from '../experience/transitions';

gsap.registerPlugin(MorphSVGPlugin);

/** The glyph's colour in each scene, in film order; it eases between them. */
const SCENE_COLOURS = ['#eaff00', '#00f0ff', '#8a9099', '#2f6bff', '#ffd400', '#ff3b3b', '#ffffff', '#2ee86a', '#ff8a1f', '#eaff00', '#d9d9d9', '#ff3b3b', '#ffffff'];

/** Where each scene's glyph morphs into the next: the transition window, or a beat around the boundary. */
const MORPHS = SCENES.slice(0, -1).map((from, i) => {
  const to = SCENES[i + 1];
  const t = TRANSITIONS.find((x) => x.from === from.id);
  const [start, end] = t ? t.window : [from.span[1] - 0.012, from.span[1] + 0.008];
  return { to, start, end };
});

/**
 * The thread through the film: a small glyph on the left edge. Between scenes
 * it morphs from one chapter's symbol into the next, scrubbed by the scroll,
 * and takes each scene's colour, so the page reads as one journey rather than
 * a run of sections.
 */
export function ChapterMark() {
  const path = useRef<SVGPathElement>(null);
  const [scene, setScene] = useState(() => sceneAt(playhead.get()));
  const [shown, setShown] = useState(false);

  useLayoutEffect(() => {
    const el = path.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      // Time is playhead units: tl.time(g) puts every morph where it belongs on the track.
      const tl = gsap.timeline({ paused: true });
      tl.set(el, { attr: { d: GLYPHS[SCENES[0].glyph] } }, 0);
      MORPHS.forEach((m) => tl.to(el, { morphSVG: { shape: GLYPHS[m.to.glyph], type: 'rotational' }, duration: m.end - m.start, ease: 'power2.inOut' }, m.start));
      tl.set({}, {}, 1);
      const set = (g: number) => {
        tl.time(g);
        el.style.stroke = SCENE_COLOURS[SCENES.indexOf(sceneAt(g) as (typeof SCENES)[number])] ?? '#eaff00';
      };
      set(playhead.get());
      return playhead.on('change', set);
    });
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const update = (g: number) => {
      const s = sceneAt(g);
      setScene((prev) => (prev.id === s.id ? prev : s));
      setShown(g > 0.075 && g < 0.948);
    };
    update(playhead.get());
    return playhead.on('change', update);
  }, []);

  return (
    <aside className="chapter-mark" data-shown={shown || undefined} aria-label={`Chapter ${scene.index}: ${scene.title}`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path ref={path} d={GLYPHS[SCENES[0].glyph]} />
      </svg>
    </aside>
  );
}
