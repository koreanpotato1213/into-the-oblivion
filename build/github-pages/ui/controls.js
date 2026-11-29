// The small permanent controls hint in the corner of the screen (#controls).
// Each scene (and each menu) sets the hint for what the keys do right now. The text is bound
// with data-i18n, so switching language updates it instantly. In the dungeon the hint sits in
// the right-hand status panel (panel: true) as stacked lines.

import { t } from '../core/i18n.js';

let current = { key: null, panel: false };

export function setControls(key, opts = {}) {
  current = { key, panel: !!opts.panel };
  const el = document.getElementById('controls');
  if (!el) return;
  if (!key) {
    delete el.dataset.i18n;
    el.textContent = '';
    el.classList.add('off');
    return;
  }
  el.dataset.i18n = key;
  el.textContent = t(key);
  el.classList.remove('off');
  el.classList.toggle('in-panel', current.panel);
}

// What is shown now (so a menu can restore the previous hint when it closes).
export const getControls = () => ({ ...current });
