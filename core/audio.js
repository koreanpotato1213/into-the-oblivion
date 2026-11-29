// WebAudio output (no audio files): sound effects here, music in core/music.js. The AudioContext is
// created on the first key press or click, so browsers allow it. Everything is wrapped in try/catch:
// if audio is unavailable the game simply stays silent.

import { BALANCE } from '../data/balance.js';
import { SFX } from '../data/sounds.js';

export { SFX };

let ctx = null;
let sfxBus = null;
let musicBus = null;
let sfxLevel = 1;     // master volume setting x sound-effect volume setting (0..1)
let musicLevel = 1;   // master volume setting x music volume setting (0..1)
let noiseCache = new WeakMap();

export function setAudioLevels(masterSteps, sfxSteps, musicSteps) {
  const max = BALANCE.settings.volumeSteps;
  sfxLevel = (masterSteps / max) * (sfxSteps / max);
  musicLevel = (masterSteps / max) * (musicSteps / max);
  if (sfxBus) sfxBus.gain.value = BALANCE.audio.sfxVolume * sfxLevel;
  if (musicBus) musicBus.gain.value = BALANCE.audio.musicVolume * musicLevel;
}

export const audioLevels = () => ({ sfx: sfxLevel, music: musicLevel });

export function ensureAudio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    sfxBus = ctx.createGain();
    musicBus = ctx.createGain();
    sfxBus.connect(ctx.destination);
    musicBus.connect(ctx.destination);
    setBusGains();
  } catch (e) {
    ctx = null;
  }
  return ctx;
}

function setBusGains() {
  sfxBus.gain.value = BALANCE.audio.sfxVolume * sfxLevel;
  musicBus.gain.value = BALANCE.audio.musicVolume * musicLevel;
}

export const audioContext = () => ctx;     // null until the first key press or click
export const musicOutput = () => musicBus;

// One second of white noise per context. Its own fixed generator: sound never touches game RNG.
function noiseBuffer(c) {
  let buffer = noiseCache.get(c);
  if (buffer) return buffer;
  buffer = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const data = buffer.getChannelData(0);
  let s = 22222;
  for (let i = 0; i < data.length; i++) { s = (s * 16807) % 2147483647; data[i] = (s / 2147483647) * 2 - 1; }
  noiseCache.set(c, buffer);
  return buffer;
}

// One sound: wave 'noise' is filtered noise (f..f2 = filter cutoff), anything else an oscillator.
export function playSound(c, out, { type, f, f2, d, v }, start, attack = 0.006) {
  const gain = c.createGain();
  const rise = Math.min(attack, d * 0.6);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), start + rise);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + d);
  gain.connect(out);

  let source;
  if (type === 'noise') {
    source = c.createBufferSource();
    source.buffer = noiseBuffer(c);
    source.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(f, start);
    if (f2 !== f) filter.frequency.exponentialRampToValueAtTime(f2, start + d);
    source.connect(filter);
    filter.connect(gain);
  } else {
    source = c.createOscillator();
    source.type = type;
    source.frequency.setValueAtTime(f, start);
    if (f2 !== f) source.frequency.linearRampToValueAtTime(f2, start + d);
    source.connect(gain);
  }
  source.start(start);
  source.stop(start + d + 0.02);
}

export function sfx(name) {
  const def = SFX[name];
  if (!def) return false;
  const c = ensureAudio();
  if (!c) return false;
  if (sfxLevel <= 0) return true;   // muted
  try {
    if (c.state === 'suspended') c.resume();
    const t0 = c.currentTime;
    for (const n of def) playSound(c, sfxBus, n, t0 + n.at);
    return true;
  } catch (e) {
    return false;
  }
}