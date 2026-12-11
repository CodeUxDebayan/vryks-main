import { KineticText } from '../components/KineticText';
import { clamp01, phase } from '../lib/math';
import { PROJECTS, QUOTES } from '../data/studio';

/**
 * 11 · Client Notes. The scene opens on a short pixel-game loading screen (a
 * segmented bar and a counter), which lifts away in chunky steps to reveal a
 * grained blue gradient behind a row of cream cards with stair-stepped (8-bit)
 * corners and a hard pixel shadow.
 * The only other pixel detail is the small playing-card index at the top-left
 * of each card: a numeral over a suit, in red or black. All reading text is
 * DM Sans 500, kept clean. Until a client signs off a quote (QUOTES in
 * data/studio.ts) the card shows the project scope instead.
 */

// Start fetching the face now so the heading doesn't swap fonts on screen.
if (typeof document !== 'undefined' && document.fonts) document.fonts.load('500 1em "DM Sans"').catch(() => {});

/* 5×7 numerals and 7×7 suits, one string per row. */
const DIGITS: Record<string, string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
};
const SUIT_BITS = {
  spade: ['0001000', '0011100', '0111110', '1111111', '1111111', '0001000', '0011100'],
  heart: ['0110110', '1111111', '1111111', '1111111', '0111110', '0011100', '0001000'],
  diamond: ['0001000', '0011100', '0111110', '1111111', '0111110', '0011100', '0001000'],
  club: ['0011100', '0011100', '1101011', '1111111', '1101011', '0001000', '0011100'],
} as const;
type Suit = keyof typeof SUIT_BITS;

/** One path of unit squares: crisp at any size, no image to load. */
function Bitmap({ rows, label }: { rows: string[]; label: string }) {
  const w = rows[0].length;
  let d = '';
  rows.forEach((row, y) => {
    for (let x = 0; x < w; x++) if (row[x] === '1') d += `M${x} ${y}h1v1h-1z`;
  });
  return (
    <svg className={`tt__bm tt__bm--${label}`} viewBox={`0 0 ${w} ${rows.length}`} style={{ width: `calc(${w} * var(--cell))`, height: `calc(${rows.length} * var(--cell))` }} shapeRendering="crispEdges" aria-hidden="true">
      <path d={d} fill="currentColor" />
    </svg>
  );
}

function PixelText({ value, label = 'num' }: { value: string; label?: string }) {
  const rows = Array.from({ length: 7 }, (_, y) => value.split('').map((c) => DIGITS[c][y]).join('0'));
  return <Bitmap rows={rows} label={label} />;
}

const HAND: { n: string; suit: Suit; red: boolean }[] = [
  { n: '01', suit: 'spade', red: false },
  { n: '02', suit: 'heart', red: true },
  { n: '03', suit: 'diamond', red: true },
  { n: '04', suit: 'club', red: false },
  { n: '05', suit: 'spade', red: false },
];

const CARDS = HAND.map((c, i) => {
  const project = PROJECTS[i % PROJECTS.length];
  const quote = QUOTES[i];
  return quote
    ? { ...c, quote: `“${quote.quote}”`, name: quote.name, role: quote.role, pending: false }
    : { ...c, quote: project.scope, name: project.client, role: project.sector, pending: true };
});

const TITLE = [{ text: 'Client Notes.' }];

const BAR = 20;

const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export function TestimonialsScene({ scrollProgress = 1 }: { scrollProgress?: number }) {
  const p = clamp01(scrollProgress);
  // Boot screen: bar fills in whole segments, then the screen lifts in 8 steps.
  const load = phase(p, 0.03, 0.2);
  const lit = Math.floor(load * BAR + 1e-6);
  const pct = String(Math.round((lit / BAR) * 100));
  const lift = Math.round(phase(p, 0.24, 0.31) * 8) / 8;
  const head = smooth(phase(p, 0.3, 0.42));

  return (
    <div className="tt" style={{ opacity: phase(p, 0, 0.08) }}>
      <div className="tt__bg" aria-hidden="true" />
      <div className="tt__grain" aria-hidden="true" />

      {lift < 1 && (
        <div className="tt__boot" aria-hidden="true" style={{ clipPath: `inset(0 0 ${lift * 100}% 0)` }}>
          <div className="tt__boot-box">
            <PixelText value="LOADING" label="boot" />
            <div className="tt__bar">
              {Array.from({ length: BAR }, (_, i) => (
                <i key={i} data-on={i < lit || undefined} />
              ))}
            </div>
            <PixelText value={`${pct}%`} label="boot" />
          </div>
        </div>
      )}

      <header className="tt__head">
        <h2 className="tt__title">
          <KineticText by="char" progress={head} parts={TITLE} />
        </h2>
      </header>

      <div className="tt__row">
        {CARDS.map((card, i) => {
          // Cards arrive in whole steps, like frames, not a smooth glide.
          const t = smooth(phase(p, 0.38 + i * 0.07, 0.52 + i * 0.07));
          const q = Math.round(t * 6) / 6;
          return (
            <article key={card.n} className="tt__slot" style={{ transform: `translateY(${Math.round(((1 - q) * 54) / 6) * 6}px)`, opacity: q > 0 ? 1 : 0, ['--i' as string]: i }}>
              <figure className="tt__card">
                <div className="tt__rim">
                  <div className="tt__face" data-red={card.red || undefined} data-pending={card.pending || undefined}>
                    <span className="tt__index" aria-hidden="true">
                      <PixelText value={card.n} />
                      <Bitmap rows={[...SUIT_BITS[card.suit]]} label="suit" />
                    </span>
                    <blockquote className="tt__quote">{card.quote}</blockquote>
                    <figcaption className="tt__by">
                      <span className="tt__name">{card.name}</span>
                      <span className="tt__role">{card.role}</span>
                    </figcaption>
                  </div>
                </div>
              </figure>
            </article>
          );
        })}
      </div>
    </div>
  );
}
