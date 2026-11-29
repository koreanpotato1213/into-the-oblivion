// Plays the looping music for the current screen. Notes are scheduled a little ahead of time on the
// WebAudio clock. Music can only start after the first key press or click (browser rule); until then
// the wanted track is just remembered.

import { BALANCE } from '../data/balance.js';
import { TRACKS } from '../data/music.js';
import { compileTrack } from '../systems/music.js';
import { audioContext, ensureAudio, musicOutput, playSound, audioLevels } from './audio.js';

const compiled = {};
export const compiledTrack = (name) => compiled[name] || (compiled[name] = compileTrack(TRACKS[name]));

let wanted = null;    // track name for the current screen, or null for silence
let playing = null;   // { name, gain, index, loopStart }

export const currentTrack = () => wanted;

// Schedules one note of a track. Shared with the audio test (which renders it offline).
export function playNote(c, out, track, music, event, start) {
  const voice = track.voices[event.voice];
  const length = event.len * music.stepSeconds;
  const hz = event.hz === null ? null : event.hz * Math.pow(2, (voice.detune || 0) / 1200);   // detune in cents
  const sound = hz !== null ? { type: voice.wave, f: hz, f2: hz, d: length * BALANCE.audio.noteLength, v: voice.vol }
    : voice.swell ? { type: 'noise', f: 500, f2: 1600, d: length, v: voice.vol }      // a breath
      : { type: 'noise', f: 5000, f2: 1200, d: Math.min(0.08, length), v: voice.vol };  // a tick
  playSound(c, out, sound, start, voice.attack);
}

function fadeOut(c, old) {
  const fade = BALANCE.audio.musicFadeMs / 1000;
  try {
    old.gain.gain.cancelScheduledValues(c.currentTime);
    old.gain.gain.setValueAtTime(old.gain.gain.value, c.currentTime);
    old.gain.gain.linearRampToValueAtTime(0, c.currentTime + fade);
  } catch (e) { /* ignore */ }
  setTimeout(() => { try { old.gain.disconnect(); } catch (e) { /* already gone */ } }, BALANCE.audio.musicFadeMs + 100);
}

function tick() {
  const c = audioContext();
  if (!c || c.state !== 'running') return;
  try {
    if (playing && playing.name !== wanted) { fadeOut(c, playing); playing = null; }
    if (!wanted) return;
    if (!playing) {
      const gain = c.createGain();
      gain.gain.setValueAtTime(0, c.currentTime);
      gain.gain.linearRampToValueAtTime(1, c.currentTime + BALANCE.audio.musicFadeMs / 1000);
      gain.connect(musicOutput());
      playing = { name: wanted, gain, index: 0, loopStart: c.currentTime + 0.05 };
    }
    const track = TRACKS[playing.name];
    const music = compiledTrack(playing.name);
    const horizon = c.currentTime + BALANCE.audio.scheduleAheadMs / 1000;
    for (;;) {
      const event = music.events[playing.index];
      const start = playing.loopStart + event.step * music.stepSeconds;
      if (start >= horizon) break;
      // notes whose time has passed (muted, or the tab was asleep) are skipped, not bunched up
      if (start >= c.currentTime - 0.02 && audioLevels().music > 0) playNote(c, playing.gain, track, music, event, Math.max(start, c.currentTime));
      playing.index++;
      if (playing.index === music.events.length) { playing.index = 0; playing.loopStart += music.steps * music.stepSeconds; }
    }
  } catch (e) {
    playing = null;
  }
}

export function playMusic(name) { wanted = name && TRACKS[name] ? name : null; tick(); }

export function initMusic() {
  const unlock = () => {
    const c = ensureAudio();
    if (c && c.state === 'suspended' && !document.hidden) c.resume().then(tick).catch(() => {});
  };
  window.addEventListener('keydown', unlock, true);
  window.addEventListener('pointerdown', unlock, true);
  document.addEventListener('visibilitychange', () => {   // silent while the tab is hidden
    const c = audioContext();
    if (!c) return;
    (document.hidden ? c.suspend() : c.resume()).catch(() => {});
  });
  setInterval(tick, BALANCE.audio.tickMs);
}