/**
 * The journal's palette, shared with Why us so its outro hands over on the
 * exact colours the diagnosis opens on. One backdrop per page of the book:
 * the cover, then a colour for each letter of the name.
 */
export const JOURNAL_BACKDROPS = ['#b5532f', '#2f4a3a', '#a9761b', '#2f5170', '#7d2e36', '#24221f'];
/** Clean paper, the same white the Why cards turn into. */
export const JOURNAL_PAPER = '#fbfaf7';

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
