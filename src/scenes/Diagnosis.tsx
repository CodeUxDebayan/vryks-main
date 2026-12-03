import type { CSSProperties, ReactNode } from 'react';
import { KineticText } from '../components/KineticText';
import { useIsMobile } from '../hooks/useIsMobile';
import { bezier, clamp01, phase, revealEase } from '../lib/math';

/**
 * 05 · The diagnosis, kept as a scrapbook journal on a red cutting mat.
 * The cover opens, then every turn of a page lays a spread open: the
 * problem on the left, circled in red marker, and its answer on the right,
 * highlighted in lime and stamped. Each answered page earns its letter of
 * the name as an index tab, so the tabs keep the tally once pages turn.
 *
 * The book is one stack of leaves: leaf 0 is the cover, its back is the
 * first problem; every later leaf carries an answer on its front and the
 * next problem on its back; the last answer is printed on the board. On a
 * phone the spine lies flat and the leaves flip upward instead.
 */
const ROWS = [
  { problem: 'Vague positioning.', symptom: 'Nobody grasps what you do at first glance.', letter: 'V', word: 'Vision', answer: 'Category authority.', detail: 'Positioning a prospect understands in five seconds.' },
  { problem: 'Rented aesthetics.', symptom: 'Your brand looks like the template next door.', letter: 'R', word: 'Resonance', answer: 'Bespoke visual craft.', detail: 'An identity art-directed for you, not adapted.' },
  { problem: 'Random acts of content.', symptom: 'Daily output, no story holding it together.', letter: 'Y', word: 'Yarn', answer: 'A scripted narrative.', detail: 'Films and editorial drops built to be remembered.' },
  { problem: 'A leaky funnel.', symptom: 'High-intent visitors leave before they convert.', letter: 'K', word: 'Kinetics', answer: 'An instrumented funnel.', detail: 'Every page and ad wired to the pipeline.' },
  { problem: 'Siloed vendors.', symptom: 'Five teams, endless syncs, nobody owns it.', letter: 'S', word: 'Studio', answer: 'One principal studio.', detail: 'Strategy, design, film and code under one roof.' },
];

/** Cover reveal, then the cover turns. */
const COVER: [number, number] = [0.12, 0.21];
const COVER_TURN: [number, number] = [0.22, 0.28];
/** Spread j starts here and lasts one beat: reveal, hold, turn. */
const SPREAD0 = 0.28;
const BEAT = 0.135;
const REVEAL = 0.1;
const TURN = 0.032;

/** Pages turn on a heavy in-out: slow to lift, quick across, soft to land. */
const turnEase = bezier(0.7, 0, 0.25, 1);
/** Stamps and stickers land with a touch of overshoot. */
const pop = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2);

function Face({ side, shade, children }: { side: 'front' | 'back'; shade: number; children: ReactNode }) {
  return (
    <div className={`jn__face jn__face--${side}`}>
      {children}
      <span className="jn__shade" style={{ opacity: shade }} />
    </div>
  );
}

function ProblemPage({ row, i, t }: { row: (typeof ROWS)[number]; i: number; t: number }) {
  const rise = revealEase(phase(t, 0, 0.32));
  const loop = revealEase(phase(t, 0.3, 0.52));
  const note = revealEase(phase(t, 0.36, 0.56));
  return (
    <div className="jn__page jn__page--problem">
      <header className="jn__head">
        <span>Problem {String(i + 1).padStart(2, '0')}</span>
        <span>/ 05</span>
      </header>
      <span className="jn__tape jn__tape--red" style={{ opacity: rise, transform: `rotate(-4deg) scaleX(${0.6 + 0.4 * rise})` }} />
      <div className="jn__problem">
        <h3 className="jn__big">
          <KineticText by="char" spread={0.45} progress={rise} parts={[{ text: row.problem }]} />
        </h3>
        <svg className="jn__loop" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M9,34 C18,6 84,2 96,32 C106,62 80,97 46,95 C12,93 -3,64 5,41 C10,25 25,13 43,9" pathLength={1} style={{ strokeDashoffset: 1 - loop }} />
        </svg>
      </div>
      <p className="jn__note" style={{ opacity: note, transform: `translateY(${(1 - note) * 10}px) rotate(-1.5deg)` }}>
        <svg viewBox="0 0 40 24" aria-hidden="true">
          <path d="M3,4 C10,20 22,20 34,12 M27,9 L35,12 L30,19" />
        </svg>
        {row.symptom}
      </p>
      <span className="jn__folio">{row.letter} · 0{i + 1}</span>
    </div>
  );
}

function AnswerPage({ row, i, t }: { row: (typeof ROWS)[number]; i: number; t: number }) {
  const sticker = pop(phase(t, 0.5, 0.66));
  const rise = revealEase(phase(t, 0.52, 0.76));
  const mark = revealEase(phase(t, 0.62, 0.84));
  const detail = revealEase(phase(t, 0.7, 0.88));
  const stamp = phase(t, 0.8, 0.94);
  const slam = revealEase(stamp);
  return (
    <div className="jn__page jn__page--answer">
      <header className="jn__head">
        <span>Answer</span>
        <span className="jn__word" style={{ opacity: rise }}>{row.word}</span>
      </header>
      <span className="jn__sticker" style={{ opacity: Math.min(1, sticker * 2), transform: `rotate(${-10 + (1 - sticker) * 30}deg) scale(${sticker})` }}>
        {row.letter}
      </span>
      <h3 className="jn__big jn__big--answer">
        <span className="jn__hl" style={{ ['--hl' as string]: mark } as CSSProperties}>
          <KineticText by="char" spread={0.45} progress={rise} parts={[{ text: row.answer }]} />
        </span>
      </h3>
      <p className="jn__detail" style={{ opacity: detail, transform: `translateY(${(1 - detail) * 10}px)` }}>
        {row.detail}
      </p>
      <span className="jn__stamp" style={{ opacity: Math.min(0.92, stamp * 3), transform: `rotate(-13deg) scale(${1.9 - 0.9 * slam})` }}>
        Answered
        <b>{String(i + 1).padStart(2, '0')}</b>
      </span>
    </div>
  );
}

function CoverPage({ t }: { t: number }) {
  const line = (a: number, b: number) => revealEase(phase(t, a, b));
  const oval = revealEase(phase(t, 0.5, 0.8));
  return (
    <div className="jn__page jn__page--cover">
      <svg className="jn__clip" viewBox="0 0 30 80" aria-hidden="true">
        <path d="M10,62 L10,14 C10,6 20,6 20,14 L20,66 C20,76 4,76 4,66 L4,20 C4,2 26,2 26,20 L26,58" />
      </svg>
      <span className="jn__oval" style={{ opacity: oval }}>
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
          <path d="M6,20 C6,6 92,4 95,18 C98,34 20,38 8,28 C2,22 10,12 30,9" pathLength={1} style={{ strokeDashoffset: 1 - oval }} />
        </svg>
        Before we touch a single pixel…
      </span>
      <span className="jn__folder" style={{ transform: `rotate(${14 - 6 * line(0.3, 0.7)}deg) scale(${pop(phase(t, 0.3, 0.6))})` }} aria-hidden="true" />
      <h2 className="jn__cover-title">
        <span className="jn__cover-line">
          <span className="jn__hl jn__hl--red" style={{ ['--hl' as string]: line(0.35, 0.6) } as CSSProperties}>
            <KineticText by="char" progress={line(0, 0.4)} parts={[{ text: 'Five problems' }]} />
          </span>
        </span>
        <span className="jn__cover-line">
          <KineticText by="char" progress={line(0.12, 0.5)} parts={[{ text: 'most brands' }]} />
        </span>
        <span className="jn__cover-line">
          <span className="jn__hl" style={{ ['--hl' as string]: line(0.5, 0.78) } as CSSProperties}>
            <KineticText by="char" progress={line(0.22, 0.6)} parts={[{ text: 'quietly' }]} />
          </span>{' '}
          <KineticText by="char" progress={line(0.3, 0.66)} parts={[{ text: 'have.' }]} />
        </span>
      </h2>
      <span className="jn__ribbon" style={{ transform: `rotate(-18deg) scale(${pop(phase(t, 0.45, 0.75))})` }} aria-hidden="true" />
      <p className="jn__cover-sub" style={{ opacity: line(0.55, 0.85) }}>
        Five diagnoses, five answers. Turn the page.
      </p>
      <span className="jn__tape jn__tape--note" style={{ opacity: line(0.65, 0.95) }}>
        <b>Scroll</b> to turn each page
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
  const finale = revealEase(phase(p, SPREAD0 + 4 * BEAT + REVEAL - 0.01, 0.97));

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

  // Closed, the cover sits centred; opening slides the spine to the centre.
  const shift = (1 - open) * 25;
  const bookStyle: CSSProperties = {
    transform: mobile ? `translateY(${-shift}%)` : `translateX(${-shift}%)`,
  };

  return (
    <div className="jn" data-axis={mobile ? 'y' : 'x'} style={{ opacity: phase(p, 0, 0.05) }}>
      <div className="jn__mat" aria-hidden="true" />
      <div className="jn__grain" aria-hidden="true" />

      <ol className="sr-only">
        {ROWS.map((row) => (
          <li key={row.letter}>
            {row.problem} {row.symptom} Answered by {row.word}: {row.answer} {row.detail}
          </li>
        ))}
      </ol>

      <div className="jn__stage" aria-hidden="true">
        <div className="jn__book" style={bookStyle}>
          {/* Loose sheets under each side of the book. */}
          <span className="jn__under jn__under--a" />
          <span className="jn__under jn__under--b" />
          <span className="jn__under jn__under--c" style={{ opacity: phase(open, 0.55, 0.9) }} />

          {/* The board under the last leaf carries the final answer. */}
          <div className="jn__board">
            <Face side="front" shade={0}>
              <AnswerPage row={ROWS[4]} i={4} t={spread(4)} />
            </Face>
          </div>

          {ROWS.map((_, k) => {
            const f = turnOf(k);
            const front = k === 0 ? <CoverPage t={cover} /> : <AnswerPage row={ROWS[k - 1]} i={k - 1} t={spread(k - 1)} />;
            return (
              <div key={k} className="jn__leaf" style={{ zIndex: f < 0.5 ? 20 - k : 30 + k, ...turnLeaf(f) }}>
                <Face side="front" shade={f * 0.45}>{front}</Face>
                <Face side="back" shade={(1 - f) * 0.45}>
                  <ProblemPage row={ROWS[k]} i={k} t={spread(k)} />
                </Face>
              </div>
            );
          })}

          {/* Index tabs: a letter of the name for every answered page. */}
          <ol className="jn__tabs">
            {ROWS.map((row, j) => {
              const lit = revealEase(phase(spread(j), 0.86, 1));
              return (
                <li key={row.letter} style={{ ['--lit' as string]: lit } as CSSProperties}>
                  {row.letter}
                </li>
              );
            })}
          </ol>

        </div>

        <p className="jn__closing" style={{ opacity: finale, transform: `translate(-50%, ${(1 - finale) * 16}px) rotate(-2deg)` }}>
          One architecture. <em>Five failures, answered.</em>
        </p>
      </div>
    </div>
  );
}
