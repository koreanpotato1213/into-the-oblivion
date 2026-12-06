// The Kindling Yard: Corwen. Spend a companion's skill points on its tree, and claim team passives
// (one free choice for each rank milestone you have ever reached). No new currency.

import { h } from './dom.js';
import { t } from '../core/i18n.js';
import { state } from '../core/state.js';
import { ZoneMenu, createShell, column } from './zonemenu.js';
import { Menu } from './menu.js';
import { setControls } from './controls.js';
import { portrait } from './portrait.js';
import { rosterLabel } from './member-label.js';
import { nodeText } from './tree-text.js';
import { BRANCHES, PASSIVE_IDS } from '../data/growth.js';
import { BALANCE } from '../data/balance.js';
import { levelOf, levelProgress, nextNode, choicesLeft, claimPassive } from '../systems/growth.js';
import { bar, dots, signs, rankMeter } from './meters.js';
import { icon } from './icon.js';
import { memberById, trainMember } from '../systems/roster.js';

const COLUMNS = 5;   // portraits to a row

export function openTrainerMenu(ctx, onClose) {
  const options = column(t('trainer.what'));
  const shell = createShell(ctx, 'town.trainer', [
    h('div', { class: 'trainer-head' }, portrait('corwen', 72), h('p', { class: 'note' }, t('trainer.hello'))),
    h('div', { class: 'cols' }, options.col)
  ], 'menu.hintSingle');
  let menu = null;
  // a sub-screen replaces this one until it closes
  const open = (screen) => () => {
    shell.root.classList.add('hidden');
    screen(ctx, () => { shell.root.classList.remove('hidden'); setControls('menu.hintSingle'); menu.activate(); menu.render(); });
  };
  menu = new ZoneMenu([{
    el: options.list,
    getItems: () => [
      { left: t('trainer.trees'), onConfirm: open(openTreeMenu) },
      { left: t('trainer.passives'), right: choicesLeft(state.board.bestRank, state.passives) > 0 ? t('trainer.waiting') : undefined, onConfirm: open(openPassiveMenu) }
    ]
  }], { onCancel: () => { shell.remove(); onClose(); } });
}

function openTreeMenu(ctx, onClose) {
  const members = column(t('trainer.who'));
  const branches = column(t('trainer.branches'));
  const tree = h('div', { class: 'tree' });
  const shell = createShell(ctx, 'trainer.trees', [h('div', { class: 'cols' }, members.col, branches.col), tree], 'roster.hint');
  let selected = state.roster.team[0];
  let menu = null;
  const member = () => memberById(state.roster, selected);

  const renderTree = () => {
    const m = member();
    tree.replaceChildren(
      h('div', { class: 'tree-who' }, portrait(m.species, 48),
        h('div', {}, h('strong', {}, rosterLabel(state.roster, m)),
          dots(levelOf(m.xp), BALANCE.growth.maxLevel, t('stat.level')),
          bar('xp', { label: t('stat.xp') }).set(levelProgress(m.xp) * 100, 100).el),
        h('div', { class: 'points' }, h('span', { class: 'note' }, t('stat.points')), m.sp ? signs('spark', m.sp, t('stat.points'), 2) : h('span', { class: 'note' }, '—'))),
      h('div', { class: 'tree-grid' }, ...BRANCHES.map((branch) => h('div', { class: 'tree-branch' },
        h('strong', {}, t('tree.branch.' + branch)),
        ...BALANCE.growth.nodeCosts.map((cost, i) => h('div', { class: 'tree-node' + (m.tree[branch] > i ? ' owned' : m.tree[branch] === i ? ' next' : '') },
          h('span', {}, nodeText(m.species, branch, i + 1)),
          m.tree[branch] > i ? icon('check', 2) : signs('spark', cost, t('stat.points'))))))));
  };

  const buy = (branch) => () => {
    const result = trainMember(state.roster, selected, branch);
    if (!result.ok) { shell.say(t('trainer.err.' + result.reason), true); return false; }
    state.roster = result.roster;
    shell.say(t('trainer.msg.learned', { who: rosterLabel(state.roster, member()), what: nodeText(member().species, branch, member().tree[branch]) }));
  };

  menu = new ZoneMenu([
    {
      el: members.list,
      grid: COLUMNS,
      getItems: () => state.roster.members.map((m) => ({
        left: rosterLabel(state.roster, m), art: portrait(m.species, 48), right: m.sp ? icon('spark', 2) : undefined, memberId: m.id,
        onConfirm: () => { selected = m.id; menu.setFocus(1, 0); }
      }))
    },
    {
      el: branches.list,
      getItems: () => BRANCHES.map((branch) => {
        const node = nextNode(member(), branch);
        return {
          left: t('tree.branch.' + branch),
          right: node ? signs('spark', node.cost, t('stat.points'), 2) : icon('check', 2),
          muted: !node || member().sp < node.cost,
          onConfirm: buy(branch)
        };
      })
    }
  ], {
    afterRender: renderTree,
    onFocus: (zi, item) => {
      if (zi === 0 && item && item.memberId && item.memberId !== selected) { selected = item.memberId; if (menu) { renderTree(); menu.render(); } }
    },
    onCancel: () => {
      if (menu.zi === 1) menu.setFocus(0, state.roster.members.findIndex((m) => m.id === selected)); else { shell.remove(); onClose(); }
    }
  });
}

function openPassiveMenu(ctx, onClose) {
  const list = column(t('trainer.passives'));
  const info = h('p', { class: 'note' });
  const detail = h('p', { class: 'passive-detail' });
  const shell = createShell(ctx, 'trainer.passives', [rankMeter(state.board), info, h('div', { class: 'cols' }, list.col), detail], 'menu.hintSingle');
  let menu = null;

  const status = () => {
    if (choicesLeft(state.board.bestRank, state.passives) > 0) return t('passive.choices');
    return t(state.passives.length >= PASSIVE_IDS.length ? 'passive.all' : 'passive.next');
  };

  // claiming cannot be undone, so it is always confirmed
  const confirm = (id) => () => {
    if (state.passives.includes(id)) { shell.say(t('trainer.err.claimed'), true); return false; }
    if (choicesLeft(state.board.bestRank, state.passives) <= 0) { shell.say(t('trainer.err.no_choice'), true); return false; }
    const no = h('button', { class: 'wide primary' }, t('passive.no'));
    const yes = h('button', { class: 'wide' }, t('passive.yes'));
    const box = h('div', { class: 'screen dim release-confirm passive-confirm' },
      h('div', { class: 'panel join-panel' }, h('h2', {}, t('passive.confirm', { what: t('passive.' + id) })), h('p', { class: 'note' }, t('passive.' + id + '.desc')), h('p', { class: 'note' }, t('passive.forever')), no, yes));
    ctx.overlay.append(box);
    setControls('menu.confirm.hint');
    const done = (claim) => {
      box.remove();
      setControls('menu.hintSingle');
      if (claim) {
        const result = claimPassive(state.passives, id, state.board.bestRank);
        if (result.ok) { state.passives = result.passives; shell.say(t('trainer.msg.passive', { what: t('passive.' + id) })); }
      }
      menu.activate();
      menu.render();
    };
    new Menu([{ el: no, onConfirm: () => done(false) }, { el: yes, onConfirm: () => done(true) }], { onCancel: () => done(false) });
  };

  menu = new ZoneMenu([{
    el: list.list,
    getItems: () => PASSIVE_IDS.map((id) => ({
      left: t('passive.' + id), right: state.passives.includes(id) ? t('passive.active') : undefined, muted: !state.passives.includes(id), passive: id,
      onConfirm: confirm(id)
    }))
  }], {
    afterRender: () => { info.textContent = status(); },
    onFocus: (zi, item) => { if (item) detail.textContent = t('passive.' + item.passive + '.desc'); },
    onCancel: () => { shell.remove(); onClose(); }
  });
}