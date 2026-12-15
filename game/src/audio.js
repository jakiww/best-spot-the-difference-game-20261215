// Tiny WebAudio synth: a bright chime on each find, a low buzz on a
// miss, a soft shimmer for a hint and a little jingle when a level
// clears. No audio files, everything is oscillators.

let ctx = null;
let master = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      ctx = new AC();
      // one master bus with a gentle ceiling, so stacked chimes and
      // the miss buzz never clip against each other
      master = ctx.createGain();
      master.gain.value = 0.9;
      const comp = ctx.createDynamicsCompressor();
      master.connect(comp).connect(ctx.destination);
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  find(combo = 0) {
    const base = 660 * Math.pow(1.059, Math.min(combo, 8));
    tone(base, 0, 0.18, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.24, 'sine', 0.16);
    // a chained find sparkles: third note once the combo is rolling
    if (combo >= 2) tone(base * 2, 0.14, 0.3, 'triangle', 0.12);
  },
  miss() { tone(140, 0, 0.22, 'sawtooth', 0.07); tone(98, 0.02, 0.26, 'square', 0.05); },
  hint() { tone(1180, 0, 0.3, 'sine', 0.08); tone(1560, 0.1, 0.34, 'sine', 0.06); },
  tick() { tone(920, 0, 0.06, 'square', 0.04); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.16)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.36, 'triangle', 0.13)); },
  click() { tone(520, 0, 0.07, 'triangle', 0.08); },
};

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }
