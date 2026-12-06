// Item presets, made and changed only at the Storehouse: save the Satchel into a slot, change a
// slot's items with − / +, or rename it. Enter Dungeon only picks one (scenes/prep.js).

import { h } from './dom.js';
import { t } from '../core/i18n.js';
import { input } from '../core/input.js';
import { state } from '../core/state.js';
import { ITEMS } from '../data/items.js';
import { BALANCE } from '../data/balance.js';
import * as prep from '../systems/prep.js';
import { ZoneMenu, createShell, column } from './zonemenu.js';
import { setControls } from './controls.js';
import { bar, itemRow } from './meters.js';

const EDITABLE = ITEMS.filter((i) => i.category !== 'valuables');

export const presetName = (i) => (state.presets[i] ? state.presets[i].name || t('prep.presetDefault', { n: i + 1 }) : t('prep.emptyPreset', { n: i + 1 }));

export function openPresetMenu(ctx, onClose) {
  const slots = column(t('prep.presets'));
  const actions = column(t('roster.actions'));
  const field = h('input', { type: 'text', class: 'hidden roster-input', autocomplete: 'off', spellcheck: 'false', maxlength: BALANCE.prep.nameMaxLength });
  const preview = h('div', { class: 'preset-preview' });
  const shell = createShell(ctx, 'presets.title', [h('p', { class: 'note' }, t('presets.note')), h('div', { class: 'cols' }, slots.col, actions.col), preview, field], 'roster.hint');
  let selected = 0;
  let menu = null;
  const close = () => { shell.remove(); onClose(); };

  const save = () => {
    const old = state.presets[selected];
    state.presets[selected] = { name: old ? old.name : '', items: prep.presetFromSatchel(state.inventory) };
    shell.say(t('prep.msg.saved', { name: presetName(selected) }));
  };

  const rename = () => {
    if (!state.presets[selected]) { shell.say(t('prep.err.noPreset'), true); return false; }
    const slot = selected;
    field.value = state.presets[slot].name;
    field.placeholder = t('prep.namePlaceholder');
    field.classList.remove('hidden');
    field.focus();
    setControls('prep.rename.hint');
    const finish = () => { field.classList.add('hidden'); field.blur(); setControls('roster.hint'); menu.activate(); menu.render(); };
    input.setHandler((a) => {
      if (a === 'confirm') {
        state.presets[slot].name = field.value.trim().slice(0, BALANCE.prep.nameMaxLength);
        finish();
        shell.say(t('prep.msg.renamed', { name: presetName(slot) }));
      } else if (a === 'cancel') finish();
    });
  };

  // − / + for each item, up to the Satchel's size
  const edit = () => {
    if (!state.presets[selected]) state.presets[selected] = { name: '', items: [] };
    const p = state.presets[selected];
    const max = state.inventory.satchel.length;
    const list = column('');
    const total = bar('room', { label: t('stat.room'), cls: 'big' });
    shell.root.classList.add('hidden');
    const editor = createShell(ctx, 'prep.title', [h('div', { class: 'cols' }, list.col), total.el], 'prep.edit.hint', t('prep.edit.title', { name: presetName(selected) }));
    let em = null;
    const qty = (id) => (p.items.find((e) => e.id === id) || { qty: 0 }).qty;
    const change = (id, d) => {
      const r = prep.adjustItem(p.items, id, d, max);
      if (r.ok) { p.items = r.items; editor.say(''); } else editor.say(t('prep.err.' + r.reason, { max }), true);
    };
    const done = () => { editor.remove(); shell.root.classList.remove('hidden'); setControls('roster.hint'); menu.activate(); menu.render(); };
    const spin = (id) => h('span', { class: 'qty' },
      h('span', { class: 'pm', onClick: (e) => { e.stopPropagation(); change(id, -1); em.render(); } }, '−'),
      h('span', { class: 'n' }, String(qty(id))),
      h('span', { class: 'pm', onClick: (e) => { e.stopPropagation(); change(id, 1); em.render(); } }, '+'));
    em = new ZoneMenu([{
      el: list.list,
      getItems: () => [
        ...EDITABLE.map((it) => ({
          left: t('item.' + it.id), itemId: it.id, right: spin(it.id),
          onConfirm: () => change(it.id, 1), onLeft: () => change(it.id, -1), onRight: () => change(it.id, 1)
        })),
        { left: t('prep.edit.done'), onConfirm: done }
      ]
    }], { afterRender: () => total.set(prep.presetTotal(p.items), max), onCancel: done });
  };

  menu = new ZoneMenu([
    {
      el: slots.list,
      getItems: () => state.presets.map((p, i) => ({
        left: presetName(i), muted: !p, slot: i, cls: i === selected ? 'picked' : '',
        onConfirm: () => { selected = i; menu.setFocus(1, 0); }
      }))
    },
    {
      el: actions.list,
      getItems: () => [
        { left: t('prep.save'), onConfirm: save },
        { left: t('prep.edit'), onConfirm: edit },
        { left: t('prep.rename'), onConfirm: rename },
        { left: t('common.back'), onConfirm: close }
      ]
    }
  ], {
    afterRender: () => {
      const p = state.presets[selected];
      preview.replaceChildren(h('strong', {}, presetName(selected) + ' '), p ? itemRow(p.items) : h('span', { class: 'note' }, t('prep.emptyList')));
    },
    onFocus: (zi, item) => { if (zi === 0 && item && item.slot !== undefined && item.slot !== selected) { selected = item.slot; menu && menu.render(); } },
    onCancel: () => { if (menu.zi === 1) menu.setFocus(0, selected); else close(); }
  });
}
