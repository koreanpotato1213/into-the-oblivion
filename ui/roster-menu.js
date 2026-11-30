// The roster, in the Lantern House (your base): who is on the team, who starts on the field, saved
// team line-ups, releasing, and renaming. This is the only place where companions can be renamed.

import { h } from './dom.js';
import { t } from '../core/i18n.js';
import { input } from '../core/input.js';
import { state } from '../core/state.js';
import { ZoneMenu, createShell, column } from './zonemenu.js';
import { setControls } from './controls.js';
import { portrait } from './portrait.js';
import { companionsOut } from '../systems/roster.js';
import { rosterLabel } from './member-label.js';
import { openLineupMenu } from './lineup-menu.js';
import { Menu } from './menu.js';
import { statsFor } from '../systems/growth.js';
import { BALANCE } from '../data/balance.js';
import * as roster from '../systems/roster.js';
import { SPECIES, NATIVE_IDS } from '../data/species.js';

export function openRosterMenu(ctx, onClose) {
  const list = column('');
  const actions = column(t('roster.actions'));
  const detail = h('div', { class: 'roster-detail' });
  const field = h('input', { type: 'text', class: 'hidden roster-input', autocomplete: 'off', spellcheck: 'false' });
  const shell = createShell(ctx, 'roster.title', [h('div', { class: 'cols' }, list.col, actions.col, detail), field], 'roster.hint');
  let selected = state.roster.team[0];
  const label = (m) => rosterLabel(state.roster, m);
  const member = () => roster.memberById(state.roster, selected);
  const close = () => { shell.remove(); onClose(); };

  const apply = (result, key) => {
    if (!result.ok) { shell.say(t('roster.err.' + result.reason, { max: BALANCE.team.size }), true); return false; }
    state.roster = result.roster;
    shell.say(t(key, { who: label(member()) }));
    return true;
  };

  const startRename = () => {
    const species = t('species.' + member().species);
    field.value = member().name;
    field.placeholder = species;
    field.classList.remove('hidden');
    field.focus();
    shell.say(t('roster.renameRule', { max: BALANCE.team.nameMax, species }));
    setControls('roster.rename.hint');
    const finish = () => { field.classList.add('hidden'); field.blur(); setControls('roster.hint'); menu.activate(); menu.render(); };
    input.setHandler((action) => {
      if (action !== 'confirm') return;
      const result = roster.rename(state.roster, selected, field.value);
      if (!result.ok) { shell.say(t('name.err.' + result.reason, { max: BALANCE.team.nameMax }), true); return; }
      state.roster = result.roster;
      finish();
      shell.say(t('roster.msg.renamed', { who: label(member()) }));
    });
  };

  // releasing is always confirmed
  const startRelease = () => {
    if (selected === state.roster.starterId) { shell.say(t('roster.err.protected'), true); return false; }
    if (roster.inTeam(state.roster, selected) && state.roster.team.length <= 1) { shell.say(t('roster.err.team_min'), true); return false; }
    const who = label(member());
    const species = member().species;
    const no = h('button', { class: 'wide primary' }, t('release.no'));
    const yes = h('button', { class: 'wide' }, t('release.yes'));
    const confirm = h('div', { class: 'screen dim release-confirm' },
      h('div', { class: 'panel join-panel' },
        portrait(species, 96), h('h2', {}, t('release.title', { who })), h('p', { class: 'note' }, t(NATIVE_IDS.includes(species) ? 'release.note' : 'release.noteStarter')), no, yes));
    ctx.overlay.append(confirm);
    setControls('menu.confirm.hint');
    const done = (released) => {
      confirm.remove();
      setControls('roster.hint');
      if (released) {
        const result = roster.release(state.roster, selected);
        if (result.ok) { state.roster = result.roster; selected = state.roster.starterId; shell.say(t('roster.msg.released', { who })); }
      }
      menu.activate();
      menu.setFocus(0, state.roster.members.findIndex((m) => m.id === selected));
      menu.render();
    };
    new Menu([{ el: no, onConfirm: () => done(false) }, { el: yes, onConfirm: () => done(true) }], { onCancel: () => done(false) });
  };

  const openLineups = () => {
    shell.root.classList.add('hidden');
    openLineupMenu(ctx, () => { shell.root.classList.remove('hidden'); setControls('roster.hint'); menu.activate(); menu.render(); });
  };

  const position = (id) => {
    const i = state.roster.team.indexOf(id);
    return i < 0 ? '' : i === 0 ? t('roster.lead') : t('roster.bench');
  };

  const renderDetail = () => {
    const m = member();
    const grown = statsFor(m.species, m);
    detail.replaceChildren(
      portrait(m.species, 96),
      h('strong', {}, label(m)),
      h('span', { class: 'note' }, t('roster.species', { species: t('species.' + m.species) })),
      h('span', { class: 'note' }, t('roster.stats', { lv: grown.level, hp: grown.maxHp, power: grown.power, guard: grown.guard })),
      h('span', { class: 'note' }, m.id === state.roster.starterId ? t('roster.starter') : ''),
      h('span', { class: 'note out-now' }, companionsOut(state.roster, state.seed, state.runCount).includes(m.id) ? t('roster.outNow') : ''));
  };

  let menu = null;   // the list draws once while it is being built
  menu = new ZoneMenu([
    {
      el: list.list,
      getItems: () => state.roster.members.map((m) => ({
        left: label(m), right: position(m.id), muted: !roster.inTeam(state.roster, m.id), memberId: m.id,
        onConfirm: () => { selected = m.id; menu.setFocus(1, 0); }
      }))
    },
    {
      el: actions.list,
      getItems: () => [
        roster.inTeam(state.roster, selected)
          ? { left: t('roster.remove'), onConfirm: () => apply(roster.removeFromTeam(state.roster, selected), 'roster.msg.removed') }
          : { left: t('roster.add'), onConfirm: () => apply(roster.addToTeam(state.roster, selected), 'roster.msg.added') },
        { left: t('roster.makeLead'), onConfirm: () => apply(roster.makeLead(state.roster, selected), 'roster.msg.lead') },
        { left: t('roster.rename'), onConfirm: startRename },
        { left: t('roster.lineups'), onConfirm: openLineups },
        { left: t('roster.release'), muted: selected === state.roster.starterId, onConfirm: startRelease },
        { left: t('common.back'), onConfirm: () => menu.setFocus(0, state.roster.members.findIndex((m) => m.id === selected)) }
      ]
    }
  ], {
    afterRender: () => {
      list.title.textContent = t('roster.members', { n: state.roster.members.length, kinds: SPECIES.length, team: state.roster.team.length, max: BALANCE.team.size });
      renderDetail();
    },
    onFocus: (zi, item) => {
      if (zi === 0 && item && item.memberId && item.memberId !== selected) { selected = item.memberId; if (menu) { renderDetail(); menu.render(); } }
    },
    onCancel: () => {
      if (menu.zi === 1) menu.setFocus(0, state.roster.members.findIndex((m) => m.id === selected)); else close();
    }
  });
}