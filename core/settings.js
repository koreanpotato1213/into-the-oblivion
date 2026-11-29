// The player's options: stored apart from the game save, applied immediately.

import { load, save } from './storage.js';
import * as i18n from './i18n.js';
import { setAudioLevels } from './audio.js';
import { defaultSettings, sanitizeSettings } from '../systems/settings.js';

let current = null;

export function getSettings() {
  if (!current) {
    let raw = null;
    try { raw = JSON.parse(load('settings', null)); } catch (e) { raw = null; }
    current = sanitizeSettings(raw, defaultSettings(typeof navigator !== 'undefined' ? navigator.language : 'en'));
  }
  return current;
}

export function applySettings() {
  const s = getSettings();
  setAudioLevels(s.master, s.sfx, s.music);
  if (typeof document === 'undefined') return;
  i18n.setLang(s.lang); // re-translates every data-i18n element
  const controls = document.getElementById('controls');
  if (controls) controls.classList.toggle('user-hidden', !s.showControls);
  const stage = document.getElementById('stage');
  if (stage) stage.classList.toggle('reduce-distortion', s.reduceDistortion);
}

export function updateSettings(patch) {
  current = sanitizeSettings({ ...getSettings(), ...patch }, getSettings());
  save('settings', JSON.stringify(current));
  applySettings();
}