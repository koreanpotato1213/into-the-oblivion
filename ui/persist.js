// Writing the save from the UI, with a warning when the browser cannot store it.

import { state } from '../core/state.js';
import { writeSave } from '../core/save-slot.js';
import { snapshot } from '../systems/save.js';
import { t } from '../core/i18n.js';
import { h } from './dom.js';

export function toast(text) {
  const stage = document.getElementById('stage');
  if (!stage) return;
  const el = h('div', { class: 'toast', role: 'alert' }, text);
  stage.append(el);
  setTimeout(() => el.remove(), 5000);
}

// Saves the current game. extra: { runInProgress, suspend, inventory }. Returns false if it failed.
export function persist(extra = {}) {
  const ok = writeSave(snapshot(state, extra));
  if (!ok) toast(t('save.failed'));
  return ok;
}