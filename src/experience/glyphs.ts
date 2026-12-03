import type { GlyphId } from './scenes';

/**
 * One line drawing per scene, in a 100×100 box. Chapter cuts morph the
 * outgoing scene's glyph into the incoming one, so every transition carries
 * the thread of the story: prism, door, key, headlight, warning, neon tube,
 * call, gallery frame, ink, flight, card, prompt, and finally the V.
 */
export const GLYPHS: Record<GlyphId, string> = {
  prism: 'M50,22 L78,72 L22,72 Z',
  arch: 'M30,84 L30,46 C30,20 70,20 70,46 L70,84 Z',
  keycap: 'M30,26 Q26,26 26,30 L26,70 Q26,74 30,74 L70,74 Q74,74 74,70 L74,30 Q74,26 70,26 Z',
  lens: 'M18,50 C18,36 82,36 82,50 C82,64 18,64 18,50 Z',
  alert: 'M50,20 L80,76 L20,76 Z M50,40 L50,58 M50,64 L50,67',
  tube: 'M32,40 L68,40 C82,40 82,60 68,60 L32,60 C18,60 18,40 32,40 Z',
  call: 'M50,24 C64,24 76,36 76,50 C76,64 64,76 50,76 C36,76 24,64 24,50 C24,36 36,24 50,24 Z',
  frame: 'M20,26 L80,26 L70,74 L30,74 Z',
  ink: 'M50,18 C50,18 74,46 74,60 C74,73 63,82 50,82 C37,82 26,73 26,60 C26,46 50,18 50,18 Z',
  plane: 'M16,54 L84,26 L62,80 L50,58 Z M50,58 L84,26',
  diamond: 'M50,18 L76,50 L50,82 L24,50 Z',
  prompt: 'M26,32 L50,50 L26,68 M56,70 L78,70',
  mark: 'M20,24 L50,80 L80,24',
};
