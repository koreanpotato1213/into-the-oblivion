// First-time tips: a short non-blocking card the first time each area appears
// (town, each counter, the Prep screen, the dungeon). It never steals keys, fades after a while,
// or goes away on the next key press after 3 seconds (or on a click). Shown once per browser
// (remembered in localStorage, try/catch). Tips explain controls and rules only.

import { t } from '../core/i18n.js';
import { load, save } from '../core/storage.js';
import { BALANCE } from '../data/balance.js';
import { h } from './dom.js';

const KEY = 'tips';
let seen = null;

function seenSet() {
  if (seen) return seen;
  try { seen = new Set(JSON.parse(load(KEY, '[]'))); } catch (e) { seen = new Set(); }
  return seen;
}

export const hasSeenTip = (id) => seenSet().has(id);

export function resetTips() {
  seen = new Set();
  save(KEY, '[]');
}

// position: 'top' or 'bottom'. Returns the element, or null if this tip was already shown.
export function showTip(ctx, id, { position = 'top' } = {}) {
  const s = seenSet();
  if (s.has(id)) return null;
  s.add(id);
  save(KEY, JSON.stringify([...s]));
  ctx.overlay.querySelectorAll('.tip').forEach((old) => old.remove());   // one tip at a time

  const el = h('div', { class: 'tip ' + position, role: 'status' }, h('strong', {}, t('tip.label') + ' '), t('tip.' + id));
  ctx.overlay.append(el);
  const born = performance.now();
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    window.removeEventListener('keydown', onKey, true);
    el.classList.add('gone');
    setTimeout(() => el.remove(), 300);
  };
  const onKey = () => { if (performance.now() - born > 3000) close(); };
  window.addEventListener('keydown', onKey, true);
  el.addEventListener('click', close);
  setTimeout(close, BALANCE.feedback.tipMs);
  return el;
}
