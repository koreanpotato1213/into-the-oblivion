// Option values: defaults and validation. No DOM.

import { BALANCE } from '../data/balance.js';

export function defaultSettings(browserLanguage) {
  const d = BALANCE.settings;
  return {
    lang: String(browserLanguage || '').toLowerCase().startsWith('ko') ? 'ko' : 'en',
    master: d.master, music: d.music, sfx: d.sfx,
    textSpeed: d.textSpeed,
    showControls: d.showControls,
    reduceDistortion: d.reduceDistortion
  };
}

export function sanitizeSettings(raw, defaults) {
  const s = { ...defaults };
  if (!raw || typeof raw !== 'object') return s;
  if (raw.lang === 'ko' || raw.lang === 'en') s.lang = raw.lang;
  for (const k of ['master', 'music', 'sfx']) {
    if (Number.isInteger(raw[k])) s[k] = Math.max(0, Math.min(BALANCE.settings.volumeSteps, raw[k]));
  }
  if (BALANCE.textSpeeds.includes(raw.textSpeed)) s.textSpeed = raw.textSpeed;
  for (const k of ['showControls', 'reduceDistortion']) if (typeof raw[k] === 'boolean') s[k] = raw[k];
  return s;
}