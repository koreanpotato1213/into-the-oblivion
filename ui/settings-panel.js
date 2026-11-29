// The Settings rows, shared by the Title screen and the in-game options menu.
// Left/Right changes a value, Enter moves to the next value. Changes apply and are saved at once.

import { t } from '../core/i18n.js';
import { getSettings, updateSettings } from '../core/settings.js';
import { LANGS } from '../data/strings.js';
import { BALANCE } from '../data/balance.js';
import { h } from './dom.js';

const MAX = BALANCE.settings.volumeSteps;

export function settingsPanel({ onBack, onChange = () => {} }) {
  const cycle = (list, cur, dir) => list[(list.indexOf(cur) + dir + list.length) % list.length];
  const volume = (key) => ({
    label: 'settings.' + key,
    value: () => '■'.repeat(getSettings()[key]) + '□'.repeat(MAX - getSettings()[key]) + ' ' + getSettings()[key],
    step: (dir) => updateSettings({ [key]: Math.max(0, Math.min(MAX, getSettings()[key] + dir)) }),
    next: () => updateSettings({ [key]: (getSettings()[key] + 1) % (MAX + 1) })
  });
  const choice = (label, key, list, show) => ({
    label,
    value: () => show(getSettings()[key]),
    step: (dir) => updateSettings({ [key]: cycle(list, getSettings()[key], dir) })
  });
  const toggle = (label, key) => choice(label, key, [false, true], (v) => t(v ? 'settings.on' : 'settings.off'));

  const defs = [
    choice('settings.language', 'lang', LANGS, (v) => t('lang.' + v)),
    volume('master'),
    volume('music'),
    volume('sfx'),
    choice('settings.textSpeed', 'textSpeed', BALANCE.textSpeeds, (v) => t('settings.speed.' + v)),
    toggle('settings.showControls', 'showControls'),
    toggle('settings.reduceDistortion', 'reduceDistortion')
  ];

  const rows = defs.map((def) => {
    const label = h('span', { class: 'label' });
    const value = h('span', { class: 'value' });
    const arrow = (dir, glyph) => h('span', { class: 'pm', onClick: (e) => { e.stopPropagation(); change(() => def.step(dir)); } }, glyph);
    const el = h('div', { class: 'row setting' }, label, h('span', { class: 'setting-value' }, arrow(-1, '◀'), value, arrow(1, '▶')));
    return { def, label, value, el };
  });
  const note = h('p', { class: 'note small' });
  const back = h('button', { class: 'wide' });

  const refresh = () => {
    rows.forEach((r) => { r.label.textContent = t(r.def.label); r.value.textContent = r.def.value(); });
    note.textContent = t('settings.note');
    back.textContent = t('common.back');
    onChange();
  };
  function change(fn) { fn(); refresh(); }

  const items = rows.map((r) => ({
    el: r.el,
    onLeft: () => change(() => r.def.step(-1)),
    onRight: () => change(() => r.def.step(1)),
    onConfirm: () => change(() => (r.def.next ? r.def.next() : r.def.step(1)))
  }));
  items.push({ el: back, onConfirm: onBack });
  refresh();
  return { el: h('div', { class: 'menu settings' }, rows.map((r) => r.el), note, back), items, refresh };
}