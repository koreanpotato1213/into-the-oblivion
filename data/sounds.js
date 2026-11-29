// Sound effects, written as data and played by core/audio.js (all original, no audio files).
// tone(wave, startHz, endHz, seconds, startDelay, volume)
// noise(startCutoffHz, endCutoffHz, seconds, startDelay, volume): filtered noise for thuds and rustles.

const tone = (type, f, f2, d, at = 0, v = 1) => Object.freeze({ type, f, f2, d, at, v });
const noise = (f, f2, d, at = 0, v = 1) => tone('noise', f, f2, d, at, v);

export const SFX = Object.freeze({
  // menus
  tick:    [tone('triangle', 880, 880, 0.03, 0, 0.35)],
  confirm: [tone('square', 523, 523, 0.05, 0, 0.35), tone('square', 784, 784, 0.08, 0.05, 0.35)],
  cancel:  [tone('triangle', 440, 294, 0.1, 0, 0.6)],
  error:   [tone('sawtooth', 150, 140, 0.12, 0, 0.5), tone('sawtooth', 112, 104, 0.14, 0.13, 0.5)],
  // walking and items
  move:    [noise(900, 300, 0.045, 0, 0.35)],
  pickup:  [tone('triangle', 988, 988, 0.05, 0, 0.7), tone('triangle', 1319, 1319, 0.1, 0.05, 0.7)],
  full:    [tone('square', 180, 180, 0.1, 0, 0.5), tone('square', 180, 180, 0.1, 0.15, 0.5)],
  drop:    [noise(700, 150, 0.09, 0, 0.7), tone('triangle', 220, 140, 0.09, 0, 0.5)],
  throw:   [noise(500, 3200, 0.14, 0, 0.5), tone('triangle', 520, 240, 0.12, 0, 0.35)],
  heal:    [tone('sine', 523, 523, 0.09, 0, 0.8), tone('sine', 659, 659, 0.09, 0.07, 0.8), tone('sine', 784, 784, 0.1, 0.14, 0.8), tone('sine', 1047, 1047, 0.2, 0.21, 0.5)],
  focus:   [tone('sine', 587, 1175, 0.16, 0, 0.7), tone('triangle', 1175, 1760, 0.14, 0.08, 0.35)],
  // fighting
  strike:  [noise(4000, 600, 0.09, 0, 0.7), tone('square', 300, 110, 0.09, 0, 0.4)],
  wave:    [tone('triangle', 196, 659, 0.22, 0, 0.7), noise(300, 2600, 0.24, 0, 0.45)],
  hit:     [noise(1400, 200, 0.08, 0, 0.9), tone('square', 160, 90, 0.08, 0, 0.45)],
  kill:    [noise(2400, 150, 0.18, 0, 0.7), tone('square', 392, 392, 0.06, 0.03, 0.35), tone('square', 587, 587, 0.12, 0.09, 0.35)],
  damage:  [noise(900, 100, 0.2, 0, 1), tone('sawtooth', 220, 65, 0.24, 0, 0.7)],
  blast:   [noise(3000, 60, 0.45, 0, 1), tone('sawtooth', 110, 36, 0.4, 0, 0.8)],
  sleep:   [tone('sine', 659, 440, 0.2, 0, 0.6), tone('sine', 523, 330, 0.24, 0.18, 0.6), tone('sine', 392, 247, 0.34, 0.38, 0.5)],
  // dungeon events
  whisper: [noise(1800, 500, 0.5, 0, 0.35), tone('sine', 311, 277, 0.45, 0.05, 0.3), noise(900, 2200, 0.3, 0.45, 0.25)],
  pop:     [tone('sine', 900, 200, 0.12, 0, 0.5), noise(3000, 900, 0.08, 0.02, 0.3)],
  dread:   [tone('sine', 220, 208, 0.6, 0, 0.6), tone('sine', 233, 220, 0.6, 0.04, 0.5)],
  dart:    [noise(800, 5000, 0.1, 0, 0.4), tone('triangle', 700, 1400, 0.1, 0, 0.5)],
  room:    [tone('sine', 150, 300, 0.3, 0, 0.8), noise(200, 1800, 0.34, 0, 0.4), tone('triangle', 450, 225, 0.28, 0.06, 0.35)],
  buff:    [tone('sine', 392, 494, 0.12, 0, 0.7), tone('sine', 494, 659, 0.16, 0.1, 0.6)],
  swap:    [tone('sine', 440, 880, 0.12, 0, 0.7), tone('sine', 660, 1320, 0.14, 0.07, 0.4)],
  faint:   [tone('triangle', 330, 150, 0.34, 0, 0.9), noise(600, 120, 0.2, 0.05, 0.4)],
  target:  [tone('triangle', 659, 659, 0.08, 0, 0.8), tone('triangle', 880, 880, 0.08, 0.08, 0.8), tone('triangle', 1319, 1319, 0.2, 0.16, 0.8)],
  stairs:  [tone('triangle', 262, 262, 0.07, 0, 0.7), tone('triangle', 330, 330, 0.07, 0.08, 0.7), tone('triangle', 392, 392, 0.07, 0.16, 0.7), tone('triangle', 523, 523, 0.16, 0.24, 0.7)],
  revive:  [noise(200, 2000, 0.3, 0, 0.35), tone('sine', 392, 392, 0.1, 0, 0.9), tone('sine', 523, 523, 0.1, 0.1, 0.9), tone('sine', 784, 784, 0.24, 0.2, 0.9)],
  escape:  [tone('triangle', 880, 294, 0.34, 0, 0.7), noise(3000, 300, 0.34, 0, 0.35)],
  // end of a run (these stand in for music on the Results screen)
  defeat:  [tone('triangle', 294, 294, 0.2, 0, 0.9), tone('triangle', 233, 233, 0.2, 0.22, 0.9), tone('triangle', 175, 165, 0.5, 0.44, 0.9), tone('sine', 87, 82, 0.5, 0.44, 0.8)],
  cleared: [tone('square', 523, 523, 0.1, 0, 0.35), tone('square', 659, 659, 0.1, 0.1, 0.35), tone('square', 784, 784, 0.1, 0.2, 0.35), tone('square', 1047, 1047, 0.4, 0.3, 0.35), tone('triangle', 262, 262, 0.6, 0.3, 0.7)]
});