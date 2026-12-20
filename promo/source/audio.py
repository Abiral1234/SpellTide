# Synthesises the promo soundtrack (original, royalty-free): a light marimba/pad loop
# plus UI sounds placed from events.json. Output: audio.wav (stereo, 48 kHz).
import json, sys, wave
import numpy as np

SR = 48000
ev = json.load(open(sys.argv[1] if len(sys.argv) > 1 else 'events.json'))
DUR = ev['duration']
N = int(DUR * SR)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)

def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    sig = sig[: N - i]
    L[i:i + len(sig)] += sig * gain * (1 - max(0, pan)) ; R[i:i + len(sig)] += sig * gain * (1 + min(0, pan))

def hz(m): return 440 * 2 ** ((m - 69) / 12)

def marimba(m, dur=0.9):
    t = np.arange(int(dur * SR)) / SR; f = hz(m)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 5.5) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 16) + 0.12 * np.sin(2 * np.pi * f * 10 * t) * np.exp(-t * 40)
    return s * np.minimum(1, t / 0.003)

def pad(ms, dur):
    t = np.arange(int(dur * SR)) / SR; s = np.zeros_like(t)
    for m in ms:
        for det in (-0.06, 0.05):
            f = hz(m + det); s += np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    env = np.minimum(1, t / 0.5) * np.minimum(1, (dur - t) / 0.6)
    return s / (len(ms) * 2) * env

def bass(m, dur=0.5):
    t = np.arange(int(dur * SR)) / SR; f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t * 4) * np.minimum(1, t / 0.008)

def kick():
    t = np.arange(int(0.22 * SR)) / SR
    return np.sin(2 * np.pi * (48 * t + 60 * (1 - np.exp(-t * 28)) / 28)) * np.exp(-t * 16)

def shaker(dur=0.05):
    n = int(dur * SR); x = rng.standard_normal(n); x = np.diff(x, prepend=0)  # crude high-pass
    return x * np.exp(-np.arange(n) / SR * 70)

def noise_sweep(dur, up=True):
    n = int(dur * SR); x = rng.standard_normal(n); t = np.arange(n) / n
    # one-pole low-pass with moving cutoff
    a = 0.02 + 0.5 * (t if up else 1 - t) ** 2; y = np.zeros(n); z = 0.0
    for i in range(n): z += a[i] * (x[i] - z); y[i] = z
    return y * np.sin(np.pi * t) ** 1.5

# ── music: 104 bpm, 4 bars looping  Fmaj7 | Am7 | Dm7 | Bbmaj7 (voiced warm)
BPM = 104; beat = 60 / BPM; bar = 4 * beat
CH = [([53, 57, 60, 64], 41), ([57, 60, 64, 67], 45), ([50, 57, 60, 65], 38), ([58, 62, 65, 69], 46)]
ARP = [0, 2, 1, 3, 2, 1, 3, 2]
MUSIC_START, DROP, OUTRO = 0.0, 3.2, ev['duration'] - 4.7
nb = int(DUR / bar) + 1
for b in range(nb):
    t0 = MUSIC_START + b * bar
    if t0 >= DUR: break
    notes, root = CH[b % 4]
    add(pad([n + 12 for n in notes], bar + 0.5), t0, 0.10)
    full = t0 + 1e-6 >= DROP - bar * 0.5 and t0 < DUR - 2.2
    for k in range(8):
        tk = t0 + k * beat / 2
        m = notes[ARP[k]] + 12 + (12 if (k == 4 and b % 2) else 0)
        add(marimba(m), tk, 0.20 if full else 0.13, pan=0.35 if k % 2 else -0.35)
        if full:
            add(shaker(), tk, 0.035 if k % 2 == 0 else 0.06)
    if full:
        for k in (0, 2.5): add(bass(root), t0 + k * beat, 0.30)
        for k in (0, 2): add(kick(), t0 + k * beat, 0.32)
    else:
        add(bass(root, 1.2), t0, 0.22)

# ── UI sounds
def click(f=1900):
    t = np.arange(int(0.035 * SR)) / SR
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 160) + 0.5 * rng.standard_normal(len(t)) * np.exp(-t * 400))

def blip(m, dur=0.25, decay=14):
    t = np.arange(int(dur * SR)) / SR; f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 30)) * np.exp(-t * decay) * np.minimum(1, t / 0.002)

FLIP = [72, 74, 76, 79, 81, 84]  # rising pentatonic as each tile turns
for e in ev['events']:
    k, t = e['kind'], e['t']
    if k == 'tap': add(click(1700 + rng.uniform(-150, 150)), t, 0.20)
    elif k == 'enter': add(click(1100), t, 0.26); add(blip(60, 0.12, 30), t, 0.12)
    elif k == 'flip': add(blip(FLIP[e['i'] % 6], 0.22), t, 0.13, pan=(e['i'] - 2.5) / 6)
    elif k == 'clue':
        add(blip(81, 0.5, 7), t + 0.03, 0.16); add(blip(88, 0.6, 6), t + 0.12, 0.14)
    elif k == 'win':
        for j, m in enumerate([77, 81, 84, 89, 93]): add(blip(m, 1.0, 4.5), t + j * 0.085, 0.17, pan=(j - 2) / 5)
    elif k == 'modal': add(blip(69, 0.4, 9), t, 0.12); add(blip(76, 0.5, 8), t + 0.07, 0.12)
    elif k == 'whoosh': add(noise_sweep(0.9, True), t - 0.1, 0.5)
    elif k == 'rise': add(noise_sweep(0.6, False), t, 0.22)
    elif k == 'logo':
        for j, m in enumerate([65, 72, 77, 81]): add(blip(m, 1.6, 3), t + j * 0.07, 0.15)

# ── master: fades, soft limiter
t = np.arange(N) / SR
fade = np.minimum(1, t / 0.15) * np.minimum(1, (DUR - t) / 1.6)
mix = np.stack([L, R], 1) * fade[:, None]
mix = np.tanh(mix * 1.5) / np.tanh(1.5)
mix *= 0.89 / np.max(np.abs(mix))
w = wave.open('audio.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close()
print('audio.wav', DUR, 's, peak', float(np.max(np.abs(mix))))
