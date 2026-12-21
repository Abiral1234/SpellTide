// Web-only glue: plays the sound and vibration cues from src/core/cues.js.
// Sounds are synthesised with Web Audio, so there are no audio files to download or cache.
import { cueFor, revealCue } from '../core/index.js';

const VOLUME = 0.55;
const LATE_MS = 250; // audio that took longer than this to wake up is dropped, not played late

const enabled = { sound: false, haptics: false };
let ctx = null;
let master = null;

/** Touch-first device (phone, tablet)? Sound starts on there and off on computers. */
export const isTouchDevice = () => Boolean(globalThis.matchMedia?.('(hover: none) and (pointer: coarse)').matches);

const hasVibrate = () => typeof globalThis.navigator?.vibrate === 'function';
// iPhones have no vibration API. Safari 17.4+ does tick when an <input switch> is toggled, so we toggle a hidden one.
const hasSwitchTick = () => typeof HTMLInputElement !== 'undefined' && 'switch' in HTMLInputElement.prototype;

export const canPlaySound = () => Boolean(globalThis.AudioContext || globalThis.webkitAudioContext);
export const canVibrate = () => isTouchDevice() && (hasVibrate() || hasSwitchTick());

export function setCues({ sound, haptics }) {
  enabled.sound = Boolean(sound);
  enabled.haptics = Boolean(haptics);
}

function audio() {
  if (ctx) return ctx;
  const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Ctx) return null;
  // 'ambient' mixes with the player's own music and respects the iPhone silent switch.
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { /* not supported */ }
  ctx = new Ctx();
  master = ctx.createGain();
  master.gain.value = VOLUME;
  master.connect(ctx.destination);
  return ctx;
}

function schedule(notes) {
  const t0 = ctx.currentTime + 0.005;
  for (const n of notes) {
    const start = t0 + n.at / 1000;
    const end = start + n.dur / 1000;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = n.type ?? 'sine';
    osc.frequency.setValueAtTime(n.freq, start);
    if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to, end);
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(n.gain, start + 0.008); // short fades in and out: no clicks
    env.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(env).connect(master);
    osc.start(start);
    osc.stop(end + 0.02);
  }
}

function playNotes(notes) {
  const ac = audio();
  if (!ac) return;
  if (ac.state === 'running') { schedule(notes); return; }
  // Browsers keep audio asleep until a tap or key press, and iOS puts it back to sleep after calls.
  const asked = Date.now();
  ac.resume().then(() => { if (Date.now() - asked < LATE_MS) schedule(notes); }).catch(() => {});
}

let tickLabel = null;
function switchTick() {
  if (!tickLabel) {
    tickLabel = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    tickLabel.append(input);
    tickLabel.style.display = 'none';
    tickLabel.setAttribute('aria-hidden', 'true');
    document.head.append(tickLabel); // in <head>: never rendered, focused or read out
  }
  tickLabel.click();
}

function play(cue) {
  // Cues are a nicety: they must never break a guess.
  try { if (enabled.sound) playNotes(cue.notes); } catch { /* no audio */ }
  try {
    if (!enabled.haptics || !isTouchDevice()) return;
    if (hasVibrate()) navigator.vibrate(cue.vibrate);
    else if (hasSwitchTick()) switchTick();
  } catch { /* no haptics */ }
}

/** @param {'key'|'back'|'error'|'clue'|'won'|'lost'} name */
export const playCue = (name) => play(cueFor(name));
export const playReveal = (evaluation, stepMs) => play(revealCue(evaluation, stepMs));
