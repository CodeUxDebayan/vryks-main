/**
 * The film's running order. Every timing on the page derives from this table:
 * scene mounting, cross-fades, chapter cuts, the notch nav, the mobile index,
 * the cursor counter and keyboard shortcuts. Values are fractions of the
 * whole scroll track.
 */

export type GlyphId =
  | 'prism'
  | 'arch'
  | 'keycap'
  | 'lens'
  | 'alert'
  | 'tube'
  | 'call'
  | 'frame'
  | 'ink'
  | 'plane'
  | 'diamond'
  | 'prompt'
  | 'mark';

/** How the chapter cut into this scene is shot. */
export type CutStyle = 'letterbox' | 'doors' | 'iris';

export interface SceneDef {
  id: string;
  /** Chapter number shown on cuts and in the index. */
  index: string;
  /** Short name for the notch nav. */
  nav: string;
  /** Title card text used by chapter cuts and jump cuts. */
  title: string;
  /** Cursor counter label. */
  label: string;
  glyph: GlyphId;
  cut?: CutStyle;
  /** Global window mapped onto the scene's local 0..1 (or 0..localMax). */
  enter: [number, number];
  localMax?: number;
  /** Global window over which the scene fades out. */
  exit?: [number, number];
  /** Global span the scene "owns" for nav highlighting and the counter. */
  span: [number, number];
  /** Where nav jumps land. */
  jump: number;
}

export const SCENES = [
  { id: 'hero', index: '01', nav: 'Hero', title: 'Antique, rewired', label: 'HERO', glyph: 'prism', enter: [0, 0.09], span: [0, 0.085], jump: 0 },
  { id: 'studio', index: '02', nav: 'Studio', title: 'Enter the studio', label: 'STUDIO', glyph: 'arch', enter: [0.08, 0.2], span: [0.085, 0.185], jump: 0.135 },
  { id: 'pillars', index: '03', nav: 'Pillars', title: 'Four keys, one studio', label: 'PILLARS', glyph: 'keycap', enter: [0.18, 0.295], localMax: 1.25, exit: [0.265, 0.295], span: [0.185, 0.28], jump: 0.24 },
  { id: 'why', index: '04', nav: 'Why us', title: 'Why choose us', label: 'WHY US', glyph: 'lens', enter: [0.275, 0.365], localMax: 1.2, exit: [0.368, 0.372], span: [0.28, 0.365], jump: 0.335 },
  { id: 'diagnosis', index: '05', nav: 'Problems', title: 'The diagnosis', label: 'DIAGNOSIS', glyph: 'alert', enter: [0.365, 0.44], exit: [0.448, 0.468], span: [0.365, 0.448], jump: 0.42 },
  { id: 'proposition', index: '06', nav: 'Pricing', title: 'Three ways in', label: 'WORK WITH US', glyph: 'tube', enter: [0.445, 0.51], exit: [0.525, 0.545], span: [0.448, 0.528], jump: 0.505 },
  { id: 'session', index: '07', nav: 'Meet', title: 'Pull up a chair', label: 'SESSION', glyph: 'call', enter: [0.525, 0.59], exit: [0.595, 0.615], span: [0.528, 0.598], jump: 0.565 },
  { id: 'works', index: '08', nav: 'Work', title: 'Selected work', label: 'WORKS', glyph: 'frame', enter: [0.595, 0.735], localMax: 1.12, exit: [0.752, 0.762], span: [0.598, 0.72], jump: 0.66 },
  { id: 'manifesto', index: '09', nav: 'Manifesto', title: 'What we believe', label: 'MANIFESTO', glyph: 'ink', enter: [0.744, 0.795], exit: [0.792, 0.806], span: [0.72, 0.79], jump: 0.76 },
  { id: 'clients', index: '10', nav: 'Clients', title: 'Departures', label: 'CLIENTS', glyph: 'plane', enter: [0.785, 0.84], exit: [0.84, 0.86], span: [0.79, 0.845], jump: 0.825 },
  { id: 'testimonials', index: '11', nav: 'Reviews', title: 'Client Notes', label: 'CLIENT NOTES', glyph: 'diamond', enter: [0.84, 0.895], exit: [0.895, 0.915], span: [0.845, 0.898], jump: 0.875 },
  { id: 'faq', index: '12', nav: 'FAQs', title: 'Before you book', label: 'FAQS', glyph: 'prompt', enter: [0.895, 0.942], exit: [0.948, 0.962], span: [0.898, 0.95], jump: 0.925 },
  { id: 'contact', index: '13', nav: 'Contact', title: 'Where ambition comes to life', label: 'CONTACT', glyph: 'mark', enter: [0.954, 0.986], span: [0.95, 1], jump: 0.99 },
] as const satisfies readonly SceneDef[];

export type SceneId = (typeof SCENES)[number]['id'];

/** Scenes the film passes through without a nav link of their own. */
const OFF_NAV: ReadonlySet<SceneId> = new Set(['studio', 'manifesto']);
export const NAV_SCENES = SCENES.filter((s) => !OFF_NAV.has(s.id));

export const sceneById = (id: SceneId): SceneDef => SCENES.find((s) => s.id === id)!;

export const sceneAt = (p: number): SceneDef =>
  SCENES.find((s) => p >= s.span[0] && p < s.span[1]) ?? SCENES[SCENES.length - 1];

/**
 * Stretches of the film that get more scroll than their authored length, so a
 * dense scene can breathe without retiming everything after it. Scenes stay
 * written in authored time; the stage maps scroll onto it.
 */
/** Phones scroll by flicking, and a flick travels much further than a wheel notch. */
const MOBILE = typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;

export const STRETCH: { from: number; to: number; factor: number }[] = [
  // The four pillars: keys, word, object and info need time for the eye.
  { from: 0.185, to: 0.28, factor: 2.2 },
  // Why us hands over: the cards gather into one white page.
  { from: 0.348, to: 0.365, factor: 2.4 },
  // The diagnosis: five problems and five answers, a ledger written row by row.
  // On a phone each page gets more travel, so a flick turns one page, not three.
  { from: 0.365, to: 0.448, factor: MOBILE ? 6.4 : 3.8 },
  // The session: the Join pill grows into the call, then the call holds.
  { from: 0.528, to: 0.586, factor: 2.8 },
  // The manifesto: from the moment the ink clears to the doors, the words are read at reading pace.
  { from: 0.762, to: 0.786, factor: 3.4 },
  // Clients: the board holds, clears row by row and folds into a card.
  { from: 0.79, to: 0.845, factor: 2.1 },
];

/** Total scroll track height. Long enough that each scene breathes. */
export const TRACK_HEIGHT_VH = Math.round(3400 * (1 + STRETCH.reduce((sum, s) => sum + (s.to - s.from) * (s.factor - 1), 0)));
