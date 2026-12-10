import type { CSSProperties, ReactNode } from 'react';
import { KineticText } from '../components/KineticText';
import { useIsMobile } from '../hooks/useIsMobile';
import { bezier, clamp01, phase, revealEase } from '../lib/math';
import { sceneById } from '../experience/scenes';
import { jumpToScene } from '../experience/stage';
import { JOURNAL_BACKDROPS, mixHex, pageGradient } from './journal';

/**
 * 05 · The diagnosis, printed like an annual report: every page runs from
 * near black through a band of its colour to a pale matte foot. It opens on
 * the cover the Why cards became; the cover turns, and every turn of a page lays a spread open:
 * the problem on the left, its answer on the right, highlighted and stamped
 * with the studio's seal. The room behind the book takes each page's colour,
 * and each answered page pulls out its letter of the name as a bookmark. One
 * last spread sums it up: what the muddle costs, and the studio's answer.
 *
 * The book is one stack of leaves: leaf 0 is the cover, its back is the
 * first problem; every later leaf carries an answer on its front and the
 * next problem on its back; the last leaf's back holds the cost, and the
 * summing-up answer is printed on the board. On a phone the spine lies flat
 * and the leaves flip upward instead.
 */
const ROWS = [
  { problem: 'Vague positioning.', symptom: 'Nobody grasps what you do at first glance.', letter: 'V', word: 'Vision', answer: 'Category authority.', detail: 'Positioning a prospect understands in five seconds.' },
  { problem: 'Rented aesthetics.', symptom: 'Your brand looks like the template next door.', letter: 'R', word: 'Resonance', answer: 'Bespoke visual craft.', detail: 'An identity art-directed for you, not adapted.' },
  { problem: 'Random acts of content.', symptom: 'Daily output, no story holding it together.', letter: 'Y', word: 'Yarn', answer: 'A scripted narrative.', detail: 'Films and editorial drops built to be remembered.' },
  { problem: 'A leaky funnel.', symptom: 'High-intent visitors leave before they convert.', letter: 'K', word: 'Kinetics', answer: 'An instrumented funnel.', detail: 'Every page and ad wired to the pipeline.' },
  { problem: 'Siloed vendors.', symptom: 'Five teams, endless syncs, nobody owns it.', letter: 'S', word: 'Studio', answer: 'One principal studio.', detail: 'Strategy, design, film and code under one roof.' },
];

const COST = {
  title: 'Customers see one confused brand.',
  body: 'A premium film lands on a slow website. A sharp logo sits on forgettable ads. Every gap costs a little trust, and you pay to brief each supplier all over again.',
};
const SOLUTION = {
  body: 'The people who decide what your brand stands for also design it, write it, film it, build it and grow it. You brief us once.',
  closing: 'A film gets you remembered. A funnel gets you bought.',
};
const seeServices = () => jumpToScene(sceneById('pillars').jump);

/** The cover, then one leaf for each problem and its answer. */
const LEAVES = ROWS.length + 1;
/** One colour per page; the last spread closes on the cover's blue. */
const PALETTE = [...JOURNAL_BACKDROPS, JOURNAL_BACKDROPS[0]];

/** Cover reveal, then the cover turns. */
const COVER: [number, number] = [0.02, 0.11];
const COVER_TURN: [number, number] = [0.135, 0.195];
/** Spread j starts here and lasts one beat: reveal, hold, turn. */
const SPREAD0 = 0.195;
const BEAT = 0.124;
const REVEAL = 0.086;
const TURN = 0.029;

/** Pages turn on a heavy in-out: slow to lift, quick across, soft to land. */
const turnEase = bezier(0.7, 0, 0.25, 1);
/** Stamps and stickers land with a touch of overshoot. */
const pop = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2);
const accent = (i: number) => ({ ['--accent' as string]: PALETTE[i + 1], background: pageGradient(PALETTE[i + 1]) }) as CSSProperties;
const fadeUp = (shown: boolean): CSSProperties => ({
  opacity: shown ? 1 : 0,
  transform: `translateY(${shown ? 0 : 10}px)`,
  transition: 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1) 180ms, transform 0.65s cubic-bezier(0.16, 1, 0.3, 1) 180ms',
});

function Face({ side, shade, children }: { side: 'front' | 'back'; shade: number; children: ReactNode }) {
  return (
    <div className={`jn__face jn__face--${side}`}>
      {children}
      <span className="jn__shade" style={{ opacity: shade }} />
    </div>
  );
}

function ProblemPage({ row, i, t }: { row: (typeof ROWS)[number]; i: number; t: number }) {
  const shown = t > 0.04;
  return (
    <div className="jn__page jn__page--problem" style={accent(i)}>
      <header className="jn__head">
        <span>Problem {String(i + 1).padStart(2, '0')}</span>
        <span>of 05</span>
      </header>
      <div className="jn__stack jn__stack--problem">
        <h3 className="jn__big jn__problem">
          <KineticText by="char" progress={shown ? 1 : 0} parts={[{ text: row.problem }]} />
        </h3>
        <p
          className="jn__note"
          style={{
            opacity: shown ? 1 : 0,
            transform: `translateY(${shown ? 0 : 10}px)`,
            transition: 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1) 180ms, transform 0.65s cubic-bezier(0.16, 1, 0.3, 1) 180ms',
          }}
        >
          {row.symptom}
        </p>
      </div>
      <span className="jn__folio">{row.letter}</span>
    </div>
  );
}

/** The studio's seal: a double ring with the name running round it. */
function Seal({ n }: { n: number }) {
  const id = `jn-seal-${n}`;
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <path id={id} d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
      </defs>
      <circle cx="60" cy="60" r="57" />
      <circle cx="60" cy="60" r="52" />
      <circle cx="60" cy="60" r="31" />
      <text>
        <textPath href={`#${id}`} startOffset="0" textLength="272" lengthAdjust="spacing">
          VRYKS STUDIO     ANSWERED     VRYKS STUDIO     ANSWERED
        </textPath>
      </text>
      <text x="60" y="69" textAnchor="middle" className="jn__seal-n">
        {String(n).padStart(2, '0')}
      </text>
    </svg>
  );
}

function AnswerPage({ row, i, t }: { row: (typeof ROWS)[number]; i: number; t: number }) {
  const sticker = pop(phase(t, 0.5, 0.66));
  const answerShown = t > 0.5;
  const stamp = phase(t, 0.8, 0.94);
  const slam = revealEase(stamp);
  return (
    <div className="jn__page jn__page--answer" style={accent(i)}>
      <header className="jn__head">
        <span>Answer</span>
        <span
          className="jn__word"
          style={{
            opacity: answerShown ? 1 : 0,
            transition: 'opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {row.word}
        </span>
      </header>
      <span className="jn__sticker" style={{ opacity: Math.min(1, sticker * 2), transform: `rotate(${-10 + (1 - sticker) * 30}deg) scale(${sticker})` }}>
        {row.letter}
      </span>
      <div className="jn__stack jn__stack--answer">
        <h3 className="jn__big jn__big--answer">
          <KineticText by="char" progress={answerShown ? 1 : 0} parts={[{ text: row.answer }]} />
        </h3>
        <p
          className="jn__detail"
          style={{
            opacity: answerShown ? 1 : 0,
            transform: `translateY(${answerShown ? 0 : 10}px)`,
            transition: 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1) 180ms, transform 0.65s cubic-bezier(0.16, 1, 0.3, 1) 180ms',
          }}
        >
          {row.detail}
        </p>
      </div>
      <span className="jn__stamp" style={{ opacity: Math.min(0.9, stamp * 3), transform: `rotate(-14deg) scale(${1.9 - 0.9 * slam})` }}>
        <Seal n={i + 1} />
      </span>
    </div>
  );
}

function CostPage({ t }: { t: number }) {
  const shown = t > 0.04;
  return (
    <div className="jn__page jn__page--problem jn__page--sum" style={accent(ROWS.length)}>
      <header className="jn__head">
        <span>What it costs you</span>
      </header>
      <div className="jn__stack jn__stack--problem">
        <h3 className="jn__big jn__problem">
          <KineticText by="char" progress={shown ? 1 : 0} parts={[{ text: COST.title }]} />
        </h3>
        <p className="jn__note" style={fadeUp(shown)}>
          {COST.body}
        </p>
      </div>
    </div>
  );
}

function SolutionPage({ t }: { t: number }) {
  const shown = t > 0.35;
  return (
    <div className="jn__page jn__page--answer jn__page--sum" style={accent(ROWS.length)}>
      <header className="jn__head">
        <span>Our answer</span>
      </header>
      <div className="jn__stack jn__stack--answer">
        <h3 className="jn__big jn__big--answer">
          <KineticText by="char" progress={shown ? 1 : 0} parts={[{ text: 'One team. One brain. ' }, { text: 'One voice.', style: { fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 400 } }]} />
        </h3>
        <p className="jn__detail" style={fadeUp(shown)}>
          {SOLUTION.body}
        </p>
        <button type="button" className="jn__more" tabIndex={-1} onClick={seeServices} style={{ ...fadeUp(shown), pointerEvents: shown ? 'auto' : 'none' }}>
          See every service
        </button>
      </div>
    </div>
  );
}

function CoverPage({ t }: { t: number }) {
  const shown = t > 0.04;
  return (
    <div className="jn__page jn__page--cover" style={{ ['--accent' as string]: JOURNAL_BACKDROPS[0], background: pageGradient(JOURNAL_BACKDROPS[0]) } as CSSProperties}>
      <span
        className="jn__margin"
        style={{
          opacity: shown ? 1 : 0,
          transition: 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1) 240ms',
        }}
      >
        Before we touch a single pixel
      </span>
      <h2 className="jn__cover-title">
        <span className="jn__cover-line">
          <KineticText by="char" progress={shown ? 1 : 0} parts={[{ text: 'Your brand was' }]} />
        </span>
        <span className="jn__cover-line">
          <KineticText by="char" progress={shown ? 1 : 0} parts={[{ text: 'built by six' }]} />
        </span>
        <span className="jn__cover-line">
          <KineticText by="char" progress={shown ? 1 : 0} parts={[{ text: 'people who' }]} />
        </span>
        <span className="jn__cover-line">
          <KineticText by="char" progress={shown ? 1 : 0} parts={[{ text: 'never met.' }]} />
        </span>
      </h2>
      <p
        className="jn__cover-sub"
        style={{
          opacity: shown ? 1 : 0,
          transform: `translateY(${shown ? 0 : 10}px)`,
          transition: 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1) 320ms, transform 0.7s cubic-bezier(0.16, 1, 0.3, 1) 320ms',
        }}
      >
        A logo from one studio, a website from another, ads from a third. Everyone did their part. Nobody owned the whole.
      </p>
      <span
        className="jn__tape jn__tape--note"
        style={{
          opacity: shown ? 1 : 0,
          transition: 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1) 420ms',
        }}
      >
        Scroll to turn each page
      </span>
    </div>
  );
}

export function DiagnosisScene({ scrollProgress = 1 }: { scrollProgress?: number }) {
  const p = clamp01(scrollProgress);
  const mobile = useIsMobile();
  const cover = phase(p, COVER[0], COVER[1]);
  const open = turnEase(phase(p, COVER_TURN[0], COVER_TURN[1]));
  const spread = (j: number) => phase(p, SPREAD0 + j * BEAT, SPREAD0 + j * BEAT + REVEAL);
  const finale = revealEase(phase(p, SPREAD0 + ROWS.length * BEAT + REVEAL * 0.7, 0.96));

  // Leaf k turns at the end of spread k-1 (the cover at COVER_TURN).
  const turnOf = (k: number) => {
    if (k === 0) return open;
    const at = SPREAD0 + (k - 1) * BEAT + BEAT - TURN;
    return turnEase(phase(p, at, at + TURN));
  };
  const turnLeaf = (f: number): CSSProperties => {
    const lift = Math.sin(f * Math.PI);
    return mobile
      ? { transform: `translateZ(${(lift * 30).toFixed(1)}px) rotateX(${(f * 180).toFixed(2)}deg)` }
      : { transform: `translateZ(${(lift * 30).toFixed(1)}px) rotateY(${(-f * 180).toFixed(2)}deg)` };
  };

  // The room takes the colour of the page that is open, blending as it turns.
  const leaves = Array.from({ length: LEAVES }, (_, k) => k);
  const turned = leaves.reduce((sum, k) => sum + turnOf(k), 0);
  // Only the open pages and the ones either side are drawn. The rest sit
  // hidden under them, and painting all of them at once stalled the scroll.
  const top = Math.floor(turned);
  const near = (k: number) => Math.abs(k - top) <= 1;
  const base = Math.min(PALETTE.length - 2, Math.floor(turned));
  const backdrop = mixHex(PALETTE[base], PALETTE[base + 1], turned - base);

  // Closed, the cover sits centred; opening slides the spine to the centre.
  const shift = (1 - open) * 25;
  const bookStyle: CSSProperties = {
    transform: mobile ? `translateY(${-shift}%)` : `translateX(${-shift}%)`,
  };

  return (
    <div className="jn" data-axis={mobile ? 'y' : 'x'} style={{ opacity: phase(p, 0, 0.04), background: `color-mix(in srgb, ${backdrop} 5%, #050508)` }}>

      <ol className="sr-only">
        {ROWS.map((row) => (
          <li key={row.letter}>
            {row.problem} {row.symptom} Answered by {row.word}: {row.answer} {row.detail}
          </li>
        ))}
      </ol>
      <div className="sr-only">
        <p>
          {COST.title} {COST.body}
        </p>
        <p>One team. One brain. One voice. {SOLUTION.body} {SOLUTION.closing} We build both.</p>
        <button type="button" onClick={seeServices}>
          See every service
        </button>
      </div>

      <div className="jn__stage" aria-hidden="true">
        <div className="jn__book" style={bookStyle}>
          {/* Loose sheets under each side of the book, settling in as it opens. */}
          <span className="jn__under jn__under--a" style={{ opacity: phase(p, 0.06, 0.16) }} />
          <span className="jn__under jn__under--b" style={{ opacity: phase(p, 0.06, 0.16) }} />
          <span className="jn__under jn__under--c" style={{ opacity: phase(open, 0.55, 0.9) }} />

          {/* The board under the last leaf carries the summing-up answer. */}
          <div className="jn__board" style={turned < LEAVES - 1.5 ? { display: 'none' } : undefined}>
            <Face side="front" shade={0}>
              <SolutionPage t={spread(ROWS.length)} />
            </Face>
          </div>

          {leaves.map((k) => {
            const f = turnOf(k);
            const front = k === 0 ? <CoverPage t={cover} /> : <AnswerPage row={ROWS[k - 1]} i={k - 1} t={spread(k - 1)} />;
            return (
              <div key={k} className="jn__leaf" style={{ zIndex: f < 0.5 ? 20 - k : 30 + k, display: near(k) ? undefined : 'none', ...turnLeaf(f) }}>
                <Face side="front" shade={f * 0.45}>{front}</Face>
                <Face side="back" shade={(1 - f) * 0.45}>
                  {k < ROWS.length ? <ProblemPage row={ROWS[k]} i={k} t={spread(k)} /> : <CostPage t={spread(k)} />}
                </Face>
              </div>
            );
          })}

          {/* Bookmarks: a letter of the name, in its page's colour, for every answered page. */}
          <ol className="jn__tabs" style={{ opacity: phase(p, 0.08, 0.18) }}>
            {ROWS.map((row, j) => {
              const lit = revealEase(phase(spread(j), 0.86, 1));
              return (
                <li
                  key={row.letter}
                  style={{
                    ['--lit' as string]: lit,
                    ['--tab' as string]: `color-mix(in srgb, ${JOURNAL_BACKDROPS[j + 1]} 36%, #1b1a20)`,
                    color: 'rgba(245, 245, 240, 0.88)',
                  } as CSSProperties}
                >
                  {row.letter}
                </li>
              );
            })}
          </ol>
        </div>

        <p className="jn__closing" style={{ opacity: finale, transform: `translate(-50%, ${(1 - finale) * 16}px) rotate(-2deg)` }}>
          {SOLUTION.closing} <em>We build both.</em>
        </p>
      </div>
    </div>
  );
}
