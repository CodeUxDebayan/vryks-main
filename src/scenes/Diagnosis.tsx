import { KineticText } from '../components/KineticText';
import { clamp01, phase } from '../lib/math';

/**
 * 05 · The diagnosis, written up as a ledger. Each row draws its rule, the
 * failure rises and is struck through, and its answer slides in beside it,
 * signed with a letter of the name. Rows stay once answered, so by the end
 * all five problems and all five answers sit on the page together.
 */
const ROWS = [
  { problem: 'Vague positioning.', symptom: 'Nobody grasps what you do at first glance.', letter: 'V', word: 'Vision', answer: 'Category authority.', detail: 'Positioning a prospect understands in five seconds.' },
  { problem: 'Rented aesthetics.', symptom: 'Your brand looks like the template next door.', letter: 'R', word: 'Resonance', answer: 'Bespoke visual craft.', detail: 'An identity art-directed for you, not adapted.' },
  { problem: 'Random acts of content.', symptom: 'Daily output, no story holding it together.', letter: 'Y', word: 'Yarn', answer: 'A scripted narrative.', detail: 'Films and editorial drops built to be remembered.' },
  { problem: 'A leaky funnel.', symptom: 'High-intent visitors leave before they convert.', letter: 'K', word: 'Kinetics', answer: 'An instrumented funnel.', detail: 'Every page and ad wired to the pipeline.' },
  { problem: 'Siloed vendors.', symptom: 'Five teams, endless syncs, nobody owns it.', letter: 'S', word: 'Studio', answer: 'One principal studio.', detail: 'Strategy, design, film and code under one roof.' },
];

const START = 0.12;
const BEAT = 0.15;
/** Smootherstep: zero velocity at both ends, so beats hand over without a jolt. */
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export function DiagnosisScene({ scrollProgress = 1 }: { scrollProgress?: number }) {
  const p = clamp01(scrollProgress);
  const head = phase(p, 0.02, 0.14);
  const finale = phase(p, START + BEAT * 5 - 0.02, 0.98);

  return (
    <div className="dx" style={{ opacity: phase(p, 0, 0.08) }}>
      <img className="dx__ground" src="/founder-attention.webp" alt="" aria-hidden="true" decoding="async" draggable={false} style={{ transform: `scale(${1.08 - 0.08 * p})` }} />
      <div className="dx__shade" aria-hidden="true" />

      <h2 className="dx__title">
        <KineticText progress={head} parts={[{ text: 'Problems most brands ' }, { text: 'quietly have.', style: { fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 400 } }]} />
      </h2>

      <ol className="dx__ledger">
        {ROWS.map((row, i) => {
          const local = phase(p, START + i * BEAT, START + (i + 1) * BEAT);
          // Staggered within the beat: rule, problem, strike, answer, letter.
          const rule = smooth(phase(local, 0, 0.24));
          const rise = smooth(phase(local, 0.08, 0.38));
          const strike = smooth(phase(local, 0.4, 0.54));
          const answer = smooth(phase(local, 0.52, 0.84));
          const sign = smooth(phase(local, 0.62, 0.9));
          return (
            <li key={row.letter} className="dx__row" style={{ ['--rule' as string]: rule, ['--sign' as string]: sign }} aria-label={`${row.problem} Answered by ${row.word}: ${row.answer}`}>
              <span className="dx__letter" aria-hidden="true" style={{ opacity: rise * (0.25 + 0.75 * sign), transform: `translateY(${(1 - rise) * 24}px)` }}>
                {row.letter}
              </span>

              <div className="dx__problem" aria-hidden="true" style={{ opacity: rise * (1 - strike * 0.5), transform: `translateY(${(1 - rise) * 18}px)` }}>
                <span className="dx__n">{String(i + 1).padStart(2, '0')} · Problem</span>
                <p className="dx__problem-text">
                  <KineticText by="char" spread={0.5} progress={rise} parts={[{ text: row.problem }]} />
                  <span className="dx__strike" style={{ transform: `scaleX(${strike})` }} />
                </p>
                <p className="dx__symptom">{row.symptom}</p>
              </div>

              <div className="dx__answer" aria-hidden="true" style={{ opacity: answer, transform: `translateX(${(1 - answer) * 32}px)` }}>
                <span className="dx__word">{row.word}</span>
                <p className="dx__answer-text">
                  <KineticText by="char" spread={0.5} progress={answer} parts={[{ text: row.answer }]} />
                </p>
                <p className="dx__detail">{row.detail}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="dx__foot">
        <ol className="dx__rail" aria-label="VRYKS">
          {ROWS.map((row, i) => {
            const lit = smooth(phase(p, START + i * BEAT + BEAT * 0.62, START + i * BEAT + BEAT * 0.9));
            return (
              <li key={row.letter} style={{ ['--lit' as string]: lit }}>
                <span className="dx__rail-letter">{row.letter}</span>
                <span className="dx__rail-bar">
                  <span style={{ transform: `scaleX(${lit})` }} />
                </span>
              </li>
            );
          })}
        </ol>
        <div className="dx__closing" style={{ opacity: finale }}>
          <KineticText as="div" progress={finale} parts={[{ text: 'One architecture. ' }, { text: 'Five failures, answered.', style: { fontFamily: 'var(--font-serif)', fontStyle: 'italic' } }]} />
        </div>
      </div>
    </div>
  );
}
