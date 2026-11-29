// Sound effects made with WebAudio beeps (no audio files). The AudioContext is created lazily on
// the first call, which always happens inside a key press or click, so browsers allow it.
// Everything is wrapped in try/catch: if audio is unavailable the game simply stays silent.

import { BALANCE } from '../data/balance.js';

let ctx = null;
let master = null;

function ensure() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = BALANCE.feedback.sfxVolume;
    master.connect(ctx.destination);
  } catch (e) {
    ctx = null;
  }
  return ctx;
}

// A tone: f = start Hz, f2 = end Hz (slide), d = seconds, at = start delay, v = relative volume.
const tone = (type, f, f2, d, at = 0, v = 1) => ({ type, f, f2, d, at, v });

export const SFX = Object.freeze({
  tick:    [tone('sine', 660, 660, 0.03, 0, 0.5)],
  confirm: [tone('square', 520, 780, 0.08, 0, 0.6)],
  cancel:  [tone('sine', 400, 260, 0.09, 0, 0.7)],
  rate:    [tone('sine', 600, 900, 0.07)],
  error:   [tone('sawtooth', 150, 140, 0.14, 0, 0.7), tone('sawtooth', 120, 110, 0.14, 0.15, 0.7)],
  move:    [tone('sine', 200, 180, 0.025, 0, 0.35)],
  strike:  [tone('square', 320, 110, 0.1, 0, 0.7)],
  wave:    [tone('triangle', 200, 640, 0.2, 0, 0.8)],
  hit:     [tone('square', 180, 120, 0.08, 0, 0.7)],
  kill:    [tone('square', 440, 440, 0.07, 0, 0.7), tone('square', 660, 660, 0.1, 0.07, 0.7)],
  damage:  [tone('sawtooth', 240, 70, 0.24, 0, 1)],
  pickup:  [tone('sine', 880, 880, 0.06), tone('sine', 1175, 1175, 0.09, 0.06)],
  full:    [tone('square', 180, 180, 0.12, 0, 0.8), tone('square', 180, 180, 0.12, 0.16, 0.8)],
  eat:     [tone('triangle', 330, 330, 0.05), tone('triangle', 440, 440, 0.07, 0.06)],
  heal:    [tone('sine', 523, 523, 0.07), tone('sine', 659, 659, 0.07, 0.07), tone('sine', 784, 784, 0.1, 0.14)],
  pp:      [tone('sine', 700, 1000, 0.12)],
  drop:    [tone('triangle', 260, 170, 0.09)],
  throw:   [tone('triangle', 520, 240, 0.09)],
  blast:   [tone('sawtooth', 120, 40, 0.32, 0, 1)],
  sleep:   [tone('sine', 600, 280, 0.3, 0, 0.8)],
  target:  [tone('sine', 660, 660, 0.08), tone('sine', 880, 880, 0.08, 0.08), tone('sine', 1320, 1320, 0.14, 0.16)],
  stairs:  [tone('triangle', 400, 800, 0.25)],
  revive:  [tone('sine', 392, 392, 0.1), tone('sine', 523, 523, 0.1, 0.1), tone('sine', 784, 784, 0.2, 0.2)],
  escape:  [tone('triangle', 800, 300, 0.3)],
  defeat:  [tone('sawtooth', 300, 300, 0.18), tone('sawtooth', 220, 220, 0.18, 0.2), tone('sawtooth', 140, 100, 0.4, 0.4)],
  cleared: [tone('square', 523, 523, 0.1), tone('square', 659, 659, 0.1, 0.1), tone('square', 784, 784, 0.1, 0.2), tone('square', 1047, 1047, 0.25, 0.3)]
});

export function sfx(name) {
  const def = SFX[name];
  if (!def) return false;
  const c = ensure();
  if (!c) return false;
  try {
    if (c.state === 'suspended') c.resume();
    const t0 = c.currentTime;
    for (const n of def) {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = n.type;
      osc.frequency.setValueAtTime(n.f, t0 + n.at);
      if (n.f2 !== n.f) osc.frequency.linearRampToValueAtTime(n.f2, t0 + n.at + n.d);
      gain.gain.setValueAtTime(0.0001, t0 + n.at);
      gain.gain.exponentialRampToValueAtTime(n.v, t0 + n.at + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + n.at + n.d);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t0 + n.at);
      osc.stop(t0 + n.at + n.d + 0.02);
    }
    return true;
  } catch (e) {
    return false;
  }
}
