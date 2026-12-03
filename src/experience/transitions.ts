import type { SceneId } from './scenes';
import type { DissolvePattern } from '../gl/DissolveCurtain';

/**
 * How each scene hands over to the next. Every change is a different shot, so
 * the film never cuts the same way twice in a row:
 *
 *  zoom      the camera pushes through the outgoing scene into the next
 *  morph     the next scene appears through a shape that grows to fill the frame
 *  dissolve  ink spreads across the frame (halftone dots or a burning front)
 *  tiles     the frame breaks into tiles that clear onto the next scene
 *  shutter   letterbox or theatre doors close on a chapter title
 *  dip       fade to black on a chapter title
 *  crt       the screen collapses to a line and the next one boots up
 *  journey   a route draws across the dark and runs into the next scene's vanishing point
 *
 * Hero → studio and studio → pillars are shot inside those scenes themselves.
 */
export type TransitionKind = 'zoom' | 'morph' | 'dissolve' | 'tiles' | 'shutter' | 'dip' | 'crt' | 'journey';

export type MorphShape = 'keycap' | 'circle' | 'vmark';

export interface TransitionDef {
  from: SceneId;
  to: SceneId;
  kind: TransitionKind;
  /** Global playhead window the change occupies. */
  window: [number, number];
  shutter?: 'letterbox' | 'doors';
  pattern?: DissolvePattern;
  shape?: MorphShape;
  /** Where the camera aims when zooming through the outgoing scene. */
  origin?: string;
  /** Show the incoming chapter's title card. */
  title?: boolean;
}

export const TRANSITIONS: TransitionDef[] = [
  { from: 'pillars', to: 'why', kind: 'morph', shape: 'keycap', window: [0.266, 0.3] },
  { from: 'why', to: 'diagnosis', kind: 'dissolve', pattern: 'burn', window: [0.36, 0.378] },
  { from: 'diagnosis', to: 'proposition', kind: 'tiles', window: [0.445, 0.474] },
  { from: 'proposition', to: 'session', kind: 'shutter', shutter: 'letterbox', title: true, window: [0.522, 0.55] },
  { from: 'session', to: 'works', kind: 'journey', window: [0.586, 0.626] },
  { from: 'works', to: 'manifesto', kind: 'morph', shape: 'circle', window: [0.711, 0.74] },
  { from: 'manifesto', to: 'clients', kind: 'shutter', shutter: 'doors', title: true, window: [0.782, 0.81] },
  { from: 'clients', to: 'testimonials', kind: 'dissolve', pattern: 'halftone', window: [0.837, 0.866] },
  { from: 'testimonials', to: 'faq', kind: 'crt', window: [0.892, 0.918] },
  { from: 'faq', to: 'contact', kind: 'morph', shape: 'vmark', window: [0.945, 0.972] },
];

export const transitionInto = (id: SceneId) => TRANSITIONS.find((t) => t.to === id);
export const transitionOutOf = (id: SceneId) => TRANSITIONS.find((t) => t.from === id);
export const activeTransition = (g: number) => TRANSITIONS.find((t) => g > t.window[0] && g < t.window[1]) ?? null;

export const MORPH_CLIP_ID = 'vryks-morph-clip';
