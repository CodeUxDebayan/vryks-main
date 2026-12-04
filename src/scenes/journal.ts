/**
 * The journal's palette, shared with Why us so its outro hands over on the
 * exact colours the diagnosis opens on. One backdrop per page of the book:
 * the cover, then a colour for each letter of the name, all taken from the
 * rest of the site (manifesto blue, clients orange, signal green, cyan, red, lime).
 */
export const JOURNAL_BACKDROPS = ['#1936ff', '#ff6a1f', '#14a85a', '#00a8d6', '#e8282b', '#b8d400'];
/** Text on a backdrop colour: ink on the light ones, white on the rest. */
export const inkOn = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const l = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return l > 0.62 ? '#1b1a17' : '#ffffff';
};
/** The room the book sits in: near black, like a print shot on a dark table. */
export const JOURNAL_ROOM = '#0b0b10';
/**
 * A page, after an annual report: near black at the head, a saturated band of
 * its colour through the middle, settling to a pale matte at the foot.
 */
export const pageGradient = (accent: string) =>
  `linear-gradient(180deg, #08080c 0%, #0d0d14 16%, color-mix(in srgb, ${accent} 62%, #05050a) 44%, color-mix(in srgb, ${accent} 46%, #e8e4ea) 74%, #e9e4e3 100%)`;
/** The cover's face: the gradient the Why cards turn into. */
export const JOURNAL_PAPER = pageGradient('#1936ff');

/** The closed journal's cover: page size and vertical centre, matching .jn's --pw / --ph. */
export function journalPage(vw: number, vh: number, mobile: boolean) {
  if (mobile) {
    const w = Math.min(vw * 0.88, 440);
    return { w, h: Math.min(vh * 0.35, w * 0.95), cy: vh * 0.515 };
  }
  const h = Math.min(vh * 0.78, 740, (vw * 0.44) / 0.74);
  return { w: h * 0.74, h, cy: vh * 0.525 };
}

/** Blends two #rrggbb colours. */
export function mixHex(a: string, b: string, t: number) {
  const ch = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * t)).join(',')})`;
}
