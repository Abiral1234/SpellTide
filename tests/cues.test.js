import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { cueFor, revealCue, evaluateGuess } from '../src/core/index.js';

describe('sound and vibration cues', () => {
  it('has notes and a vibration for every event', () => {
    for (const name of ['key', 'back', 'error', 'clue', 'won', 'lost']) {
      const cue = cueFor(name);
      expect(cue.notes.length, name).toBeGreaterThan(0);
      expect(cue.notes.every((n) => n.freq > 0 && n.dur > 0 && n.gain > 0 && n.gain <= 0.5), name).toBe(true);
      expect(cue.vibrate.length % 2, `${name} ends on a pulse`).toBe(1);
    }
  });

  it('plays one note and one pulse per tile, in step with the flip', () => {
    const cue = revealCue(evaluateGuess('tied', 'tide'), 90); // ●●◐◐
    expect(cue.notes.map((n) => n.at)).toEqual([0, 90, 180, 270]);
    expect(cue.vibrate).toEqual([24, 66, 24, 66, 12, 78, 12]);
  });

  it('makes a hit sound higher and feel stronger than a near, and a near than a miss', () => {
    const { notes, vibrate } = revealCue(['hit', 'near', 'miss'], 90);
    expect(notes[0].freq).toBeGreaterThan(notes[1].freq);
    expect(notes[1].freq).toBeGreaterThan(notes[2].freq);
    expect([vibrate[0], vibrate[2], vibrate[4]]).toEqual([24, 12, 5]);
  });
});

describe('cue player', () => {
  let vibrate; let started; let touch; let cues; let state; let resume;

  beforeEach(async () => {
    vi.resetModules();
    vibrate = vi.fn(); started = 0; touch = true; state = 'running';
    resume = vi.fn(() => Promise.resolve());
    const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} });
    const node = (extra) => ({ connect: (to) => to, ...extra });
    vi.stubGlobal('AudioContext', class {
      currentTime = 0;
      destination = {};
      get state() { return state; }
      resume() { return resume(); }
      createGain() { return node({ gain: param() }); }
      createOscillator() { return node({ frequency: param(), start() { started += 1; }, stop() {} }); }
    });
    vi.stubGlobal('navigator', { vibrate });
    vi.stubGlobal('matchMedia', () => ({ matches: touch }));
    cues = await import('../src/platform/cues.js');
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('is silent until switched on', () => {
    cues.playCue('won');
    expect(started).toBe(0);
    expect(vibrate).not.toHaveBeenCalled();
  });

  it('switches sound and vibration separately', () => {
    cues.setCues({ sound: true, haptics: false });
    cues.playCue('key');
    expect(started).toBe(1);
    expect(vibrate).not.toHaveBeenCalled();
    cues.setCues({ sound: false, haptics: true });
    cues.playCue('key');
    expect(started).toBe(1);
    expect(vibrate).toHaveBeenCalledWith([8]);
  });

  it('never vibrates on a computer', () => {
    touch = false;
    cues.setCues({ sound: true, haptics: true });
    cues.playCue('error');
    expect(cues.canVibrate()).toBe(false);
    expect(vibrate).not.toHaveBeenCalled();
    expect(started).toBe(2);
  });

  it('wakes sleeping audio, and drops a sound that would play late', async () => {
    state = 'suspended';
    cues.setCues({ sound: true });
    cues.playCue('key');
    await Promise.resolve(); await Promise.resolve();
    expect(started).toBe(1);

    vi.useFakeTimers();
    let wake;
    resume.mockReturnValue(new Promise((r) => { wake = r; }));
    cues.playCue('key');
    vi.advanceTimersByTime(2000);
    wake();
    await Promise.resolve(); await Promise.resolve();
    expect(started).toBe(1);
  });

  it('never throws when audio or vibration fails', () => {
    vi.stubGlobal('AudioContext', class { constructor() { throw new Error('no audio'); } });
    vibrate.mockImplementation(() => { throw new Error('blocked'); });
    cues.setCues({ sound: true, haptics: true });
    expect(() => cues.playCue('won')).not.toThrow();
    expect(() => cues.playReveal(['hit', 'miss'], 90)).not.toThrow();
  });
});
