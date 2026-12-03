// WebAudio synth: tiny oscillator blips, no audio files, starts after first input.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when) {
  if (muted || !ctx) return;
  const t0 = ctx.currentTime + (when || 0);
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp); amp.connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  pick() { ensureAudio(); tone(620, 0.08, 'triangle', 0.10); },
  drop() { ensureAudio(); tone(420, 0.07, 'triangle', 0.08); },
  brew(combo) {
    ensureAudio();
    const base = 520 + Math.min(combo, 5) * 40;
    tone(base, 0.12, 'sine', 0.14);
    tone(base * 1.25, 0.12, 'sine', 0.14, 0.09);
    tone(base * 1.5, 0.22, 'sine', 0.16, 0.18);
  },
  bad() { ensureAudio(); tone(160, 0.22, 'sawtooth', 0.07); tone(120, 0.25, 'sawtooth', 0.06, 0.08); },
  levelUp() {
    ensureAudio();
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.13, i * 0.11));
  },
  tick() { ensureAudio(); tone(880, 0.05, 'square', 0.04); },
  gameOver() {
    ensureAudio();
    [392, 330, 262].forEach((f, i) => tone(f, 0.25, 'triangle', 0.11, i * 0.16));
  },
};
