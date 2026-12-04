import { useEffect, useRef } from 'react';
import { keySound, warmKeySounds } from '../experience/audio';
import { jumpToScene } from '../experience/stage';
import { setCursor } from '../components/CustomCursor';
import { KineticText } from '../components/KineticText';
import { useIsMobile } from '../hooks/useIsMobile';
import { clamp01, phase } from '../lib/math';

/**
 * 03 · Four keys, one studio. The keys of the name fall into place, then each
 * pillar takes the frame in turn: its name sweeps across in giant type, its
 * object rises onto the word and follows the pointer, and on the way out the
 * object flies past the camera. The
 * finale lines the four objects up under "Zero silos."
 */
const PILLARS = [
  {
    key: 'V',
    title: 'Production',
    object: '/ace.webp',
    description: 'Films, shoots, reels and scripts that look expensive and move people.',
    tags: 'Brand films, photography, reels, scriptwriting, post and VFX',
  },
  {
    key: 'R',
    title: 'Technology',
    object: '/lego.webp',
    description: 'Websites, apps and funnels engineered to convert. Fast, animated, measurable.',
    tags: 'Web and WebGL, e-commerce, funnels, automation, analytics',
  },
  {
    key: 'Y',
    title: 'Design',
    object: '/puzzle.webp',
    description: 'Interfaces, systems and art direction with a point of view you can feel.',
    tags: 'UI and UX, art direction, motion, 3D, design systems',
  },
  {
    key: 'K',
    title: 'Branding',
    object: '/dice.webp',
    description: 'Positioning, identity and voice for companies, brands and people.',
    tags: 'Strategy, identity, naming, verbal identity, personal brands',
  },
];
const KEYS = ['V', 'R', 'Y', 'K', 'S'];

/** Local progress at which the morph into the next scene begins (playhead 0.266); the scene finishes by then. */
const END = 0.93;
const INTRO: [number, number] = [0.1, 0.26];
const CHAPTER0 = 0.26;
const CHAPTER = 0.15;
const OUTRO: [number, number] = [0.86, 1];

/** Pillars scene geometry (see scenes.ts): enter window and local overshoot. */
const ENTER: [number, number] = [0.18, 0.295];
const LOCAL_MAX = 1.25;
/** Playhead at the middle of chapter i; the fifth key lands on the finale. */
const chapterJump = (i: number) => {
  const q = i < PILLARS.length ? CHAPTER0 + (i + 0.5) * CHAPTER : OUTRO[0] + 0.3 * (OUTRO[1] - OUTRO[0]);
  return ENTER[0] + ((q * END) / LOCAL_MAX) * (ENTER[1] - ENTER[0]);
};
const press = (i: number) => {
  keySound(KEYS[i]);
  jumpToScene(chapterJump(i));
};

const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
/** Cubic ease-out: soft enough that each move is readable at scroll speed. */
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeIn = (t: number) => t * t * t;

export function FourPillarsScene({ scrollProgress = 0 }: { scrollProgress?: number }) {
  const q = clamp01(scrollProgress / END);
  const mobile = useIsMobile();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => warmKeySounds(KEYS), []);

  // Pointer parallax for the objects and cards, written as CSS variables.
  useEffect(() => {
    const el = root.current;
    if (!el || mobile) return;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
    };
    const loop = () => {
      raf = requestAnimationFrame(loop);
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      el.style.setProperty('--px', x.toFixed(4));
      el.style.setProperty('--py', y.toFixed(4));
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, [mobile]);

  const intro = phase(q, INTRO[0], INTRO[1]);
  const outro = phase(q, OUTRO[0], OUTRO[1]);
  // After the intro the keys shrink into a small progress row at the top of the frame.
  const dock = smooth(phase(q, INTRO[1] - 0.03, INTRO[1] + 0.03));
  const pressedCount = PILLARS.filter((_, i) => q >= CHAPTER0 + i * CHAPTER + 0.02).length + (outro > 0.3 ? 1 : 0);
  const headline = smooth(phase(q, INTRO[0] + 0.05, INTRO[1] - 0.02)) * (1 - smooth(phase(q, INTRO[1] - 0.02, INTRO[1] + 0.02)));

  return (
    <div ref={root} className="px" style={{ opacity: phase(scrollProgress, 0.02, 0.12) }}>
      <div className="px__keys" style={{ transform: `translate(-50%, ${(1 - dock) * 26 + dock * 11}vh) scale(${1 - dock * 0.5})` }}>
        {KEYS.map((k, i) => {
          const fall = easeOut(phase(intro, i * 0.1, i * 0.1 + 0.45));
          const pressed = i < pressedCount;
          return (
            <button
              key={k}
              type="button"
              className="px__key"
              data-pressed={pressed || undefined}
              aria-label={i < PILLARS.length ? `Go to ${PILLARS[i].title}` : 'Go to the finale'}
              onClick={() => press(i)}
              onPointerEnter={() => {
                keySound(k, 0.45);
                setCursor('hover');
              }}
              onPointerLeave={() => setCursor('explore')}
              style={{ opacity: Math.min(1, fall * 2), transform: `translateY(${(1 - fall) * -70}vh) rotate(${(1 - fall) * (i % 2 ? 18 : -14)}deg)` }}
            >
              <img src={`/four-pillar-keys/normal/${k}.webp`} alt="" draggable={false} className="px__key-up" />
              <img src={`/four-pillar-keys/pressed/${k}.webp`} alt="" draggable={false} className="px__key-down" />
            </button>
          );
        })}
      </div>

      <h2 className="px__intro" style={{ opacity: headline }}>
        <KineticText by="char" progress={smooth(phase(intro, 0.35, 0.95))} parts={[{ text: 'Four pillars. ' }, { text: 'One studio.', style: { fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 400 } }]} />
      </h2>

      {PILLARS.map((pillar, i) => {
        // Chapters never overlap: each word is gone before the next one sweeps in.
        const c = phase(q, CHAPTER0 + i * CHAPTER, CHAPTER0 + (i + 1) * CHAPTER);
        if (c <= 0 || c >= 1) return null;
        const exit = easeIn(phase(c, 0.8, 0.98));
        const objIn = easeOut(phase(c, 0.08, 0.36));
        const copy = smooth(phase(c, 0.22, 0.42)) * (1 - smooth(phase(c, 0.74, 0.86)));
        return (
          <section key={pillar.title} className="px__chapter" aria-label={pillar.title}>
            {/* Letters arrive one after another and peel off the same way, so the word stretches and gathers as it sweeps. */}
            <div className="px__word" aria-hidden="true">
              {[...pillar.title.toUpperCase()].map((ch, ci, all) => {
                const lag = ci / all.length;
                const inT = easeOut(phase(c, 0.02 + lag * 0.12, 0.3 + lag * 0.12));
                const outT = easeIn(phase(c, 0.78 + lag * 0.08, 0.98));
                return (
                  <span key={ci} style={{ display: 'inline-block', transform: `translate3d(${(1 - inT) * 48 - outT * 60}vw, ${(1 - inT) * 6}vh, 0) rotate(${(1 - inT) * 14 - outT * 10}deg)`, opacity: Math.min(1, inT * 2) * (1 - outT) }}>
                    {ch}
                  </span>
                );
              })}
            </div>
            <div
              className="px__object"
              style={{
                opacity: objIn * (1 - exit),
                transform: `translate3d(-50%, calc(-50% + ${(1 - objIn) * 46 - exit * 14}vh), 0) scale(${0.5 + objIn * 0.5 + exit * 1.6}) rotate(${(1 - objIn) * -30}deg) rotateX(calc(var(--py, 0) * -16deg)) rotateY(calc(var(--px, 0) * 22deg))`,
              }}
            >
              <img src={pillar.object} alt={pillar.title} draggable={false} />
            </div>
            <div className="px__info" style={{ opacity: copy, transform: `translateY(${(1 - copy) * 24}px)` }}>
              <span className="px__index">{String(i + 1).padStart(2, '0')} of 04</span>
              <p className="px__desc">{pillar.description}</p>
              <p className="px__tags">{pillar.tags}</p>
            </div>
          </section>
        );
      })}

      {outro > 0 && (
        <section className="px__outro" aria-label="Zero silos">
          <div className="px__row">
            {PILLARS.map((pillar, i) => {
              const t = easeOut(phase(outro, i * 0.08, i * 0.08 + 0.4));
              return (
                <button
                  key={pillar.title}
                  type="button"
                  className="px__pick"
                  style={{ opacity: t, transform: `translateY(${(1 - t) * 40}px)` }}
                  onClick={() => press(i)}
                  onPointerEnter={() => setCursor('hover')}
                  onPointerLeave={() => setCursor('explore')}
                >
                  <img src={pillar.object} alt="" draggable={false} />
                  <span>{pillar.title}</span>
                </button>
              );
            })}
          </div>
          <h3 className="px__silos">
            <KineticText by="char" progress={smooth(phase(outro, 0.25, 0.75))} parts={[{ text: 'Zero ' }, { text: 'silos.', style: { fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 400 } }]} />
          </h3>
        </section>
      )}
    </div>
  );
}
