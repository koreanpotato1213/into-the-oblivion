// Enter Dungeon: get ready and go down, all on one screen. Pick an item preset (made at the
// Storehouse) and a team line-up (saved at the Lantern House), see the Satchel and the party, and
// choose where to go. "Edit inventory" (next to the Satchel) moves single items to and from storage.
// Every item/money change goes through systems/inventory.js, as the town counters do.

import { h } from '../ui/dom.js';
import { flash } from '../ui/feedback.js';
import { setControls } from '../ui/controls.js';
import { showTip } from '../ui/tips.js';
import { t } from '../core/i18n.js';
import { state, acceptedJob } from '../core/state.js';
import { ZoneMenu } from '../ui/zonemenu.js';
import { ITEM_BY_ID } from '../data/items.js';
import * as inv from '../systems/inventory.js';
import * as prep from '../systems/prep.js';
import * as roster from '../systems/roster.js';
import { persist } from '../ui/persist.js';
import { TOWN } from '../data/town.js';
import { bar, dots, coins, itemRow } from '../ui/meters.js';
import { itemIcon } from '../ui/icon.js';
import { portrait } from '../ui/portrait.js';
import { rosterLabel } from '../ui/member-label.js';
import { openStorageMenu } from '../ui/storage-menu.js';
import { presetName } from '../ui/preset-menu.js';
import { DUNGEON_BY_ID } from '../data/dungeons.js';
import { unlockedDungeons } from '../systems/story.js';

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
    if (!unlockedDungeons(state.story).includes(state.destination)) state.destination = unlockedDungeons(state.story)[0];

    // the item presets to pick from: the automatic "Last run", then every saved slot
    const itemChoices = () => [{ label: t('prep.lastRun'), items: state.lastRun.items },
      ...state.presets.map((p, i) => (p ? { label: presetName(i), items: p.items } : null)).filter(Boolean)];
    const teamChoices = () => state.roster.lineups.map((l, i) => (l ? i : null)).filter((i) => i !== null);
    let itemPick = 0, teamPick = 0;
    let applied = null;      // items of the preset loaded last (drives the warning)
    let summary = null;      // what loading it did

    // ---- DOM ------------------------------------------------------------
    const list = h('div', { class: 'list' });
    const editList = h('div', { class: 'list edit-inv' });
    const room = bar('room', { label: t('stat.room'), cls: 'big' });
    const satchelEl = h('div', { class: 'satchel-view' });
    const walletEl = h('p', { class: 'note' });
    const partyEl = h('div', { class: 'party-view' });
    const destEl = h('div', { class: 'destination' });
    const summaryEl = h('div', { class: 'summary' });
    const status = h('p', { class: 'status' });
    const say = (text, isError = false) => { status.textContent = text; if (isError) flash(status); };

    ctx.overlay.append(
      h('div', { class: 'screen prep-screen' },
        h('h2', {}, t('prep.title')),
        h('div', { class: 'prep-body' },
          h('div', { class: 'col prep-left' }, list),
          h('div', { class: 'prep-right' },
            h('div', { class: 'prep-head' }, h('h3', {}, t('stat.satchel')), room.el, editList),
            satchelEl, walletEl,
            h('h3', {}, t('prep.party')), partyEl,
            h('div', { class: 'prep-info' }, destEl, summaryEl))),
        status));
    setControls('prep.hint');
    showTip(ctx, 'prep', { position: 'bottom' });

    // ---- actions --------------------------------------------------------
    const loadItems = () => {
      const choice = itemChoices()[itemPick];
      const r = prep.applyPreset(state.inventory, choice.items);
      state.inventory = r.state;
      applied = choice.items;
      summary = r.summary;
      say(t('prep.msg.applied', { name: choice.label }));
    };

    const sendTeam = () => {
      const slots = teamChoices();
      if (!slots.length) { say(t('prep.noLineups'), true); return false; }
      const r = roster.useLineup(state.roster, slots[teamPick]);
      if (!r.ok) { say(t('roster.err.' + r.reason), true); return false; }
      state.roster = r.roster;
      say(t('lineup.msg.used', { n: slots[teamPick] + 1 }));
    };

    const editInventory = () => {
      root.classList.add('hidden');
      openStorageMenu(ctx, () => { root.classList.remove('hidden'); setControls('prep.hint'); menu.activate(); menu.render(); }, { editOnly: true });
    };

    const doEnter = () => {
      const job = acceptedJob();
      if (job && job.type === 'delivery' && job.dungeon === state.destination && inv.freeSlots(state.inventory) === 0) { say(t('job.needRoom'), true); return false; }
      state.lastRun = { items: prep.presetFromSatchel(state.inventory) }; // automatic "Last run"
      ctx.scenes.go('dungeon');
    };

    // ←→ on a row changes the choice; Enter uses it
    const cycle = (get, set, n) => (d) => () => { if (n() > 1) { set((get() + d + n()) % n()); say(''); } };
    const items = cycle(() => itemPick, (v) => { itemPick = v; }, () => itemChoices().length);
    const team = cycle(() => teamPick, (v) => { teamPick = v; }, () => teamChoices().length);

    const rows = () => {
      const open = unlockedDungeons(state.story);   // the story opens the others
      const travel = (d) => () => {
        const i = open.indexOf(state.destination);
        state.destination = open[(i + d + open.length) % open.length];
        say(open.length > 1 ? '' : t('prep.onlyOne'));
      };
      const slots = teamChoices();
      teamPick = Math.min(teamPick, Math.max(0, slots.length - 1));
      itemPick = Math.min(itemPick, itemChoices().length - 1);
      return [
        { left: t('prep.itemsPick', { name: itemChoices()[itemPick].label }), right: '◀▶', cls: 'pick-row', onLeft: items(-1), onRight: items(1), onConfirm: loadItems },
        { left: t('prep.teamPick', { name: slots.length ? t('lineup.slot', { n: slots[teamPick] + 1 }) : t('prep.teamNow') }), right: slots.length > 1 ? '◀▶' : undefined, cls: 'pick-row', onLeft: team(-1), onRight: team(1), onConfirm: sendTeam },
        { left: t('prep.destination', { name: t('place.' + state.destination) }), right: open.length > 1 ? '◀▶' : undefined, cls: 'dest-row', onLeft: travel(-1), onRight: travel(1), onConfirm: travel(1) },
        { left: t('prep.enter'), cls: 'primary', onConfirm: doEnter },
        { left: t('common.toTown'), onConfirm: toTown }
      ];
    };

    // ---- what is shown on the right --------------------------------------
    const renderSatchel = () => {
      const s = state.inventory;
      room.set(s.satchel.length - inv.freeSlots(s), s.satchel.length);
      satchelEl.replaceChildren(...s.satchel.map((id) => h('span', { class: 'slot' + (id ? '' : ' empty-slot'), title: id ? name(id) : '' },
        id ? [h('span', { class: 'sr-only' }, name(id)), itemIcon(id, 2)] : null)));
      walletEl.replaceChildren(coins(t('money.wallet', { n: fmt(s.wallet) })));
      partyEl.replaceChildren(...state.roster.team.map((id) => {
        const m = roster.memberById(state.roster, id);
        return h('div', { class: 'party-card' }, portrait(m.species, 48), h('span', {}, rosterLabel(state.roster, m)));
      }));
    };

    const renderInfo = () => {
      const place = DUNGEON_BY_ID[state.destination];
      const job = acceptedJob();
      destEl.replaceChildren(...[
        h('div', { class: 'dest-line' }, h('p', { class: 'dest-title' }, t('place.' + place.id)), dots(place.floors, place.floors, t('stat.floors', { n: place.floors }))),
        h('p', { class: 'note' }, t('mood.' + place.id)),
        h('p', { class: 'note' }, t('prep.dangers', { list: Object.keys(place.events).map((e) => t('event.' + e)).join(sep) })),
        h('p', { class: 'note' }, t('prep.suggest'), itemRow(place.suggest.map((id) => ({ id, qty: 1 })))),
        job ? h('p', { class: job.dungeon === place.id ? 'note' : 'warn' }, job.dungeon === place.id ? t('prep.jobHere') : t('prep.jobElsewhere', { name: t('place.' + job.dungeon) })) : null
      ].filter(Boolean));

      const lines = [h('p', { class: 'note' }, t('prep.preview', { name: itemChoices()[itemPick].label }), itemRow(itemChoices()[itemPick].items))];
      if (summary) {
        const tallyRow = (ids) => itemRow(prep.tally(ids).map((e) => ({ id: e.id, qty: e.n })));
        if (summary.withdrawn.length) lines.push(h('p', { class: 'note' }, t('prep.summary.took'), tallyRow(summary.withdrawn)));
        if (summary.bought.length) lines.push(h('p', { class: 'note' }, t('prep.summary.bought'), tallyRow(summary.bought.map((b) => b.id)), ' ', coins(fmt(summary.spent))));
      }
      const missing = applied ? prep.shortfall(state.inventory, applied) : [];
      if (missing.length) {
        const reason = (e) => (ITEM_BY_ID[e.id].buy === null ? t('err.not_for_sale') : state.inventory.wallet < ITEM_BY_ID[e.id].buy ? t('err.not_enough_money') : t('prep.reasonNotLoaded'));
        lines.push(h('div', { class: 'warn' }, h('strong', {}, '⚠ ' + t('prep.warnTitle')), ...missing.map((e) => h('div', {}, t('prep.warnItem', { name: name(e.id), n: e.qty, reason: reason(e) })))));
      }
      summaryEl.replaceChildren(...lines);
    };

    const root = ctx.overlay.querySelector('.prep-screen');
    const menu = new ZoneMenu([
      { el: list, getItems: rows },
      { el: editList, getItems: () => [{ left: t('prep.editInventory'), onConfirm: editInventory }] }
    ], {
      afterRender: () => { renderSatchel(); renderInfo(); },
      onCancel: toTown
    });
  }
};
