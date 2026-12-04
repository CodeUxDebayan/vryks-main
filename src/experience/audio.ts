import { useSyncExternalStore } from 'react';

/** Studio ambience. Created lazily so the track is only fetched on first play. */
interface AudioState {
  playing: boolean;
  current: number;
  duration: number;
}

const SRC = '/bg.mp3';
let el: HTMLAudioElement | null = null;
let state: AudioState = { playing: false, current: 0, duration: 0 };
const listeners = new Set<() => void>();

const emit = (patch: Partial<AudioState>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

function element() {
  if (el) return el;
  el = new Audio(SRC);
  el.loop = true;
  el.volume = 0.55;
  el.preload = 'metadata';
  el.addEventListener('loadedmetadata', () => el && isFinite(el.duration) && emit({ duration: el.duration }));
  el.addEventListener('timeupdate', () => el && Math.floor(el.currentTime) !== Math.floor(state.current) && emit({ current: el.currentTime }));
  el.addEventListener('play', () => emit({ playing: true }));
  el.addEventListener('pause', () => emit({ playing: false }));
  return el;
}

export const ambient = {
  toggle() {
    const a = element();
    if (a.paused) a.play().catch(() => emit({ playing: false }));
    else a.pause();
  },
  restart() {
    const a = element();
    a.currentTime = 0;
    emit({ current: 0 });
  },
  seek(ratio: number) {
    const a = element();
    if (!isFinite(a.duration)) return;
    a.currentTime = Math.min(1, Math.max(0, ratio)) * a.duration;
    emit({ current: a.currentTime });
  },
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useAmbient = () => useSyncExternalStore(subscribe, () => state, () => state);

export const formatTime = (sec: number) => {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** The keycap sounds recorded for the VRYKS keys, one per letter. */
const keySounds = new Map<string, HTMLAudioElement>();
function keyAudio(letter: string) {
  let a = keySounds.get(letter);
  if (!a) {
    a = new Audio(`/four-pillar-keys/sounds/${letter}.wav`);
    a.preload = 'auto';
    keySounds.set(letter, a);
  }
  return a;
}
/** Fetch the key sounds ahead of time so the first press is not late. */
export const warmKeySounds = (letters: string[]) => letters.forEach(keyAudio);
export function keySound(letter: string, volume = 0.9) {
  const a = keyAudio(letter);
  a.volume = volume;
  a.currentTime = 0;
  // Browsers block audio until the visitor has clicked or tapped somewhere.
  a.play().catch(() => {});
}
