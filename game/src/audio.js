// Tiny WebAudio synth: no audio files, works offline. Created lazily on the
// first user gesture so browsers do not block it.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, start, dur, type = 'sine', gain = 0.12) {
  if (muted) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const t = ctx.currentTime + start;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sfx = {
  click: () => tone(620, 0, 0.08, 'triangle'),
  found: (streak = 1) => {
    const base = 660 + Math.min(streak, 8) * 60;
    tone(base, 0, 0.14, 'triangle', 0.16);
    tone(base * 1.5, 0.07, 0.18, 'triangle', 0.14);
  },
  miss: () => tone(160, 0, 0.22, 'sawtooth', 0.07),
  hint: () => { tone(880, 0, 0.12, 'sine'); tone(1174, 0.1, 0.16, 'sine'); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.15)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, i * 0.14, 0.28, 'triangle', 0.12)),
};
