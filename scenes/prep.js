// The Prep screen at the Threshold (dungeon gate): the normal way to prepare. One screen with
// presets, Satchel, Storage, Shop prices and money. Every item/money change goes through
// systems/inventory.js (directly, or via systems/prep.js applyPreset), the same functions the
// town counters use.

import { h } from '../ui/dom.js';
import { flash } from '../ui/feedback.js';
import { setControls } from '../ui/controls.js';
import { showTip } from '../ui/tips.js';
import { t } from '../core/i18n.js';
import { input } from '../core/input.js';
import { state, acceptedJob } from '../core/state.js';
import { ZoneMenu, createShell, column } from '../ui/zonemenu.js';
import { ITEMS, ITEM_BY_ID } from '../data/items.js';
import { BALANCE } from '../data/balance.js';
import * as inv from '../systems/inventory.js';
import * as prep from '../systems/prep.js';
import { persist } from '../ui/persist.js';
import { TOWN } from '../data/town.js';
import { DUNGEON_BY_ID } from '../data/dungeons.js';
import { unlockedDungeons } from '../systems/story.js';

const EDITABLE = ITEMS.filter((i) => i.category !== 'valuables');

const GATE = TOWN.counters.find((c) => c.id === 'gate');
const AT_GATE = Object.freeze({ x: GATE.x, y: GATE.y + GATE.h });   // where you step back to in the square

export const prepScene = {
  pause() {
    return { inDungeon: false, saveAndQuit: () => persist(), relocalize: () => this.ctx.scenes.go('prep') };
  },

  enter(ctx) {
    this.ctx = ctx;
    const toTown = () => ctx.scenes.go('town', { pos: { ...AT_GATE } });
    const name = (id) => t('item.' + id);
    const fmt = (n) => t('money.fmt', { n });
    const sep = t('prep.listSep');
    const itemQty = (id, n) => t('prep.itemQty', { name: name(id), n });

    if (!unlockedDungeons(state.story).includes(state.destination)) state.destination = unlockedDungeons(state.story)[0];
    let selected = 0;        // 0 = Last run, 1..3 = preset slots
    let applied = null;      // items of the preset used by the last Apply (drives the warning)
    let summary = null;      // result of the last Apply
    let focusPreset = null;  // preset row under the cursor (for the preview line)

    // ---- preset helpers -------------------------------------------------
    const slotOf = (i) => state.presets[i - 1];
    const presetItems = (i) => (i === 0 ? state.lastRun.items : (slotOf(i) ? slotOf(i).items : []));
    const presetName = (i) => (i === 0 ? t('prep.lastRun')
      : slotOf(i) ? (slotOf(i).name || t('prep.presetDefault', { n: i })) : t('prep.emptyPreset', { n: i }));
    const describe = (items) => (items.length ? items.map((e) => itemQty(e.id, e.qty)).join(sep) : t('prep.emptyList'));
    const tallyText = (ids) => prep.tally(ids).map((e) => itemQty(e.id, e.n)).join(sep);

    // ---- DOM ------------------------------------------------------------
    const left = column(t('prep.presets'));
    const satchel = column('');
    const storage = column(t('storage.storage'));
    const shop = column(t('prep.shop'));
    const money = column(t('storage.money'));
    const wallet = h('p', { class: 'note' });
    const bank = h('p', { class: 'note' });
    money.list.append(wallet, bank);
    const renameInput = h('input', {
      type: 'text', class: 'hidden', autocomplete: 'off', spellcheck: 'false',
      maxlength: BALANCE.prep.nameMaxLength, i18nPlaceholder: 'prep.namePlaceholder'
    });
    renameInput.placeholder = t('prep.namePlaceholder');
    left.col.insertBefore(renameInput, left.list);
    left.col.classList.add('prep-left');
    [satchel, storage, shop].forEach((c) => c.col.classList.add('prep-col'));
    money.col.classList.add('prep-money');

    const preview = h('p', { class: 'preview' });
    const destEl = h('div', { class: 'destination' });
    const summaryEl = h('div', { class: 'summary' });
    const status = h('p', { class: 'status' });
    const say = (text, isError = false) => { status.textContent = text; if (isError) flash(status); };

    ctx.overlay.append(
      h('div', { class: 'screen prep-screen' },
        h('h2', {}, t('prep.title')),
        h('div', { class: 'prep-body' },
          left.col,
          h('div', { class: 'prep-right' },
            h('div', { class: 'prep-cols' }, satchel.col, storage.col, shop.col, money.col),
            h('div', { class: 'prep-info' }, destEl, preview, summaryEl))),
        status,
        null));
    setControls('prep.hint');
    showTip(ctx, 'prep', { position: 'bottom' });

    // ---- actions --------------------------------------------------------
    const apply = (res, msgKey, params) => {
      if (res.ok) { state.inventory = res.state; say(t(msgKey, params)); return true; }
      say(t('err.' + res.reason), true);
      return false;
    };

    const doApply = () => {
      if (selected > 0 && !slotOf(selected)) { say(t('prep.err.noPreset'), true); return false; }
      const items = presetItems(selected);
      const r = prep.applyPreset(state.inventory, items);
      state.inventory = r.state;
      applied = items;
      summary = r.summary;
      say(t('prep.msg.applied', { name: presetName(selected) }));
    };

    const doSave = () => {
      let slot = selected;
      if (slot === 0) {
        slot = state.presets.findIndex((p) => p === null) + 1;
        if (slot === 0) { say(t('prep.err.noFreeSlot'), true); return false; }
      }
      const existing = slotOf(slot);
      state.presets[slot - 1] = { name: existing ? existing.name : '', items: prep.presetFromSatchel(state.inventory) };
      selected = slot;
      say(t('prep.msg.saved', { name: presetName(slot) }));
    };

    const doEdit = () => {
      if (selected === 0) { say(t('prep.err.lastRun'), true); return false; }
      if (!slotOf(selected)) state.presets[selected - 1] = { name: '', items: [] };
      openEditor(selected);
    };

    const doRename = () => {
      if (selected === 0) { say(t('prep.err.lastRun'), true); return false; }
      if (!slotOf(selected)) { say(t('prep.err.noPreset'), true); return false; }
      const slot = selected;
      renameInput.value = slotOf(slot).name;
      renameInput.classList.remove('hidden');
      renameInput.focus();
      setControls('prep.rename.hint');
      const finish = () => { renameInput.classList.add('hidden'); renameInput.blur(); setControls('prep.hint'); menu.activate(); menu.render(); };
      input.setHandler((a) => {
        if (a === 'confirm') {
          slotOf(slot).name = renameInput.value.trim().slice(0, BALANCE.prep.nameMaxLength);
          finish();
          say(t('prep.msg.renamed', { name: presetName(slot) }));
        } else if (a === 'cancel') finish();
      });
    };

    const doEnter = () => {
      state.lastRun = { items: prep.presetFromSatchel(state.inventory) }; // automatic "Last run"
      ctx.scenes.go('dungeon');
    };

    // ---- preset editor (+/-) -------------------------------------------
    const openEditor = (slot) => {
      const p = slotOf(slot);
      const max = state.inventory.satchel.length;
      const list = column(t('prep.edit.title', { name: presetName(slot) }));
      const total = h('p', { class: 'note' });
      const shell = createShell(ctx, 'prep.title', [h('div', { class: 'cols' }, list.col), total], 'prep.edit.hint', t('prep.edit.title', { name: presetName(slot) }));
      let em = null;
      const qty = (id) => (p.items.find((e) => e.id === id) || { qty: 0 }).qty;
      const change = (id, d) => {
        const r = prep.adjustItem(p.items, id, d, max);
        if (r.ok) { p.items = r.items; shell.say(''); } else shell.say(t('prep.err.' + r.reason, { max }), true);
      };
      const close = () => { shell.remove(); menu.activate(); menu.render(); };
      const spin = (id) => h('span', { class: 'qty' },
        h('span', { class: 'pm', onClick: (e) => { e.stopPropagation(); change(id, -1); em.render(); } }, '−'),
        h('span', { class: 'n' }, String(qty(id))),
        h('span', { class: 'pm', onClick: (e) => { e.stopPropagation(); change(id, 1); em.render(); } }, '+'));
      em = new ZoneMenu([{
        el: list.list,
        getItems: () => [
          ...EDITABLE.map((it) => ({
            left: name(it.id), itemId: it.id, right: spin(it.id),
            onConfirm: () => change(it.id, 1), onLeft: () => change(it.id, -1), onRight: () => change(it.id, 1)
          })),
          { left: t('prep.edit.done'), onConfirm: close }
        ]
      }], {
        afterRender: () => { total.textContent = t('prep.edit.total', { used: prep.presetTotal(p.items), max }); },
        onCancel: close
      });
    };

    // ---- lists ----------------------------------------------------------
    const warningNode = () => {
      const missing = applied ? prep.shortfall(state.inventory, applied) : [];
      if (!missing.length) return h('div', { class: 'info' });
      const reason = (e) => {
        const it = ITEM_BY_ID[e.id];
        if (it.buy === null) return t('err.not_for_sale');
        return state.inventory.wallet < it.buy ? t('err.not_enough_money') : t('prep.reasonNotLoaded');
      };
      return h('div', { class: 'warn' },
        h('strong', {}, '⚠ ' + t('prep.warnTitle')),
        ...missing.map((e) => h('div', {}, t('prep.warnItem', { name: name(e.id), n: e.qty, reason: reason(e) }))));
    };

    const leftItems = () => {
      const rows = [];
      for (let i = 0; i <= BALANCE.prep.maxPresets; i++) {
        const items = presetItems(i);
        const filled = i === 0 || slotOf(i);
        rows.push({
          left: presetName(i),
          right: (selected === i ? t('prep.selectedMark') + ' ' : '') + (filled ? t('prep.itemsCount', { n: prep.presetTotal(items) }) : ''),
          muted: !filled,
          presetIndex: i,
          onConfirm: () => { selected = i; say(''); }
        });
      }
      rows.push({ skip: true, cls: 'divider' });
      rows.push({ left: t('prep.apply'), onConfirm: doApply });
      rows.push({ left: t('prep.save'), onConfirm: doSave });
      rows.push({ left: t('prep.edit'), onConfirm: doEdit });
      rows.push({ left: t('prep.rename'), onConfirm: doRename });
      rows.push({ skip: true, node: warningNode() });
      const open = unlockedDungeons(state.story);   // the story opens the others
      const travel = (d) => () => {
        const i = open.indexOf(state.destination);
        state.destination = open[(i + d + open.length) % open.length];
        say('');
      };
      rows.push(open.length > 1
        ? { left: t('prep.destination', { name: t('place.' + state.destination) }), right: '◀▶', cls: 'dest-row', onLeft: travel(-1), onRight: travel(1), onConfirm: travel(1) }
        : { left: t('prep.destination', { name: t('place.' + state.destination) }), cls: 'dest-row', onConfirm: () => { say(t('prep.onlyOne')); } });
      rows.push({ left: t('prep.enter'), cls: 'primary', onConfirm: doEnter });
      rows.push({ left: t('common.toTown'), onConfirm: toTown });
      return rows;
    };

    const zones = [
      { el: left.list, getItems: leftItems },
      {
        el: satchel.list,
        getItems: () => state.inventory.satchel.map((id, slot) => id
          ? { left: name(id), itemId: id, onConfirm: () => apply(inv.deposit(state.inventory, slot), 'msg.deposited', { name: name(id) }) }
          : { left: t('storage.emptySlot'), muted: true, onConfirm: () => { say(t('err.empty_slot'), true); return false; } })
      },
      {
        el: storage.list,
        emptyKey: 'storage.empty',
        getItems: () => ITEMS.filter((i) => inv.storageCount(state.inventory, i.id) > 0).map((i) => ({
          left: name(i.id),
          itemId: i.id,
          right: t('common.count', { n: inv.storageCount(state.inventory, i.id) }),
          onConfirm: () => apply(inv.withdraw(state.inventory, i.id), 'msg.withdrew', { name: name(i.id) })
        }))
      },
      {
        el: shop.list,
        getItems: () => ITEMS.filter((i) => i.buy !== null).map((i) => ({
          left: name(i.id),
          itemId: i.id,
          right: fmt(i.buy),
          onConfirm: () => apply(inv.buy(state.inventory, i.id), 'msg.bought', { name: name(i.id), price: fmt(i.buy) })
        }))
      }
    ];

    // what the chosen dungeon is like, what to bring, and where your job is
    const renderDestination = () => {
      const place = DUNGEON_BY_ID[state.destination];
      const job = acceptedJob();
      const events = Object.keys(place.events).map((e) => t('event.' + e)).join(sep);
      destEl.replaceChildren(...[
        h('p', { class: 'dest-title' }, t('prep.destInfo', { name: t('place.' + place.id), floors: place.floors })),
        h('p', { class: 'note' }, t('mood.' + place.id)),
        h('p', { class: 'note' }, t('prep.dangers', { list: events })),
        h('p', { class: 'note' }, t('prep.suggest', { list: place.suggest.map(name).join(sep) })),
        job ? h('p', { class: job.dungeon === place.id ? 'note' : 'warn' }, job.dungeon === place.id ? t('prep.jobHere') : t('prep.jobElsewhere', { name: t('place.' + job.dungeon) })) : null
      ].filter(Boolean));
    };

    const renderInfo = () => {
      renderDestination();
      const i = focusPreset !== null ? focusPreset : selected;
      preview.textContent = t('prep.preview', { name: presetName(i), list: describe(presetItems(i)) });

      const lines = [];
      if (!summary) lines.push(h('p', { class: 'note' }, t('prep.summary.none')));
      else {
        const s = summary;
        if (!s.deposited.length && !s.withdrawn.length && !s.bought.length) lines.push(h('p', { class: 'note' }, t('prep.summary.nothing')));
        if (s.deposited.length) lines.push(h('p', { class: 'note' }, t('prep.summary.stored', { list: tallyText(s.deposited) })));
        if (s.withdrawn.length) lines.push(h('p', { class: 'note' }, t('prep.summary.took', { list: tallyText(s.withdrawn) })));
        if (s.bought.length) {
          lines.push(h('p', { class: 'note' }, t('prep.summary.bought', { list: tallyText(s.bought.map((b) => b.id)) })));
          lines.push(h('p', { class: 'note' }, t('prep.summary.spent', { n: fmt(s.spent) })));
        }
      }
      summaryEl.replaceChildren(...lines);
    };

    const menu = new ZoneMenu(zones, {
      afterRender: () => {
        const s = state.inventory;
        satchel.title.textContent = t('storage.satchel', { used: s.satchel.length - inv.freeSlots(s), total: s.satchel.length });
        wallet.textContent = t('money.wallet', { n: fmt(s.wallet) });
        bank.textContent = t('money.bank', { n: fmt(s.bank) });
        renderInfo();
      },
      onFocus: (zi, item) => {
        const f = zi === 0 && item && item.presetIndex !== undefined ? item.presetIndex : null;
        if (f !== focusPreset) { focusPreset = f; renderInfo(); }
      },
      onCancel: toTown
    });
  }
};
