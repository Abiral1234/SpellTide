import { HIT, NEAR, MISS } from './evaluate.js';

/**
 * Sound and vibration cues as plain data, so the web app (or a native one) only has to play them.
 * A cue is {notes, vibrate}:
 *   notes:   [{at, freq, to?, dur, gain, type?}]  times in ms from now; `to` glides the pitch
 *   vibrate: [on, off, on, …] in ms, the shape navigator.vibrate() takes
 */
const SCALE = [523, 587, 659, 784, 880, 1047, 1175]; // C5 upwards: hits climb across the word

const TILE = {
  [HIT]: (i) => ({ freq: SCALE[i % SCALE.length], dur: 170, gain: 0.5, type: 'triangle' }),
  [NEAR]: () => ({ freq: 370, dur: 130, gain: 0.4, type: 'triangle' }),
  [MISS]: () => ({ freq: 196, dur: 80, gain: 0.32, type: 'sine' }),
};
const TILE_BUZZ = { [HIT]: 24, [NEAR]: 12, [MISS]: 5 };

const CUES = {
  key: { notes: [{ at: 0, freq: 520, to: 660, dur: 45, gain: 0.22 }], vibrate: [8] },
  back: { notes: [{ at: 0, freq: 420, to: 300, dur: 55, gain: 0.22 }], vibrate: [8] },
  error: {
    notes: [{ at: 0, freq: 190, to: 150, dur: 90, gain: 0.5, type: 'triangle' }, { at: 110, freq: 170, to: 125, dur: 120, gain: 0.5, type: 'triangle' }],
    vibrate: [35, 45, 35],
  },
  clue: {
    notes: [{ at: 0, freq: 440, to: 880, dur: 130, gain: 0.35 }, { at: 100, freq: 660, to: 1320, dur: 190, gain: 0.3 }],
    vibrate: [15, 60, 15],
  },
  won: {
    notes: [523, 659, 784, 1047].map((freq, i) => ({ at: i * 95, freq, dur: i === 3 ? 480 : 190, gain: 0.5, type: 'triangle' })),
    vibrate: [25, 70, 25, 70, 25, 70, 90],
  },
  lost: {
    notes: [392, 330, 262].map((freq, i) => ({ at: i * 170, freq, dur: i === 2 ? 420 : 200, gain: 0.4, type: 'triangle' })),
    vibrate: [60, 90, 120],
  },
};

/** One note and one pulse per tile, in step with the flip animation (stepMs apart). */
export function revealCue(evaluation, stepMs) {
  return {
    notes: evaluation.map((s, i) => ({ at: i * stepMs, ...TILE[s](i) })),
    vibrate: evaluation.flatMap((s, i) => (i < evaluation.length - 1 ? [TILE_BUZZ[s], stepMs - TILE_BUZZ[s]] : [TILE_BUZZ[s]])),
  };
}

/** @param {'key'|'back'|'error'|'clue'|'won'|'lost'} name */
export const cueFor = (name) => CUES[name];
