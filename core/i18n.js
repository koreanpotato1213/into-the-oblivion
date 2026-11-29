// i18n: reads /data/strings.js. DOM text is bound with data-i18n="key" (textContent)
// and data-i18n-placeholder="key"; apply() re-translates everything, so switching
// language updates all visible text instantly.

import { STRINGS, LANGS } from '../data/strings.js';

let lang = 'en';
const warned = new Set();

export function getLang() { return lang; }

export function t(key, params) {
  let s = (STRINGS[lang] && STRINGS[lang][key]);
  if (s === undefined) {
    if (!warned.has(key)) { warned.add(key); console.warn('[i18n] missing key', key, 'for', lang); }
    return key;
  }
  if (params) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in params ? params[k] : m));
  return s;
}

function applyEl(el) {
  if (el.dataset.i18n) el.textContent = t(el.dataset.i18n);
  if (el.dataset.i18nPlaceholder) el.placeholder = t(el.dataset.i18nPlaceholder);
}

export function apply(root = document.body) {
  if (root.dataset && (root.dataset.i18n || root.dataset.i18nPlaceholder)) applyEl(root);
  root.querySelectorAll('[data-i18n],[data-i18n-placeholder]').forEach(applyEl);
}

export function setLang(code) {
  if (!LANGS.includes(code)) return;
  lang = code;
  document.documentElement.lang = code;
  document.title = t('game.title');
  apply(document.body);
}
