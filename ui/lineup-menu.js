// Saved team line-ups, in the Lantern House: save the current team, or send a saved one out.

import { h } from './dom.js';
import { t } from '../core/i18n.js';
import { state } from '../core/state.js';
import { ZoneMenu, createShell, column } from './zonemenu.js';
import { rosterLabel } from './member-label.js';
import * as roster from '../systems/roster.js';

export function openLineupMenu(ctx, onClose) {
  const slots = column(t('lineup.slots'));
  const actions = column(t('roster.actions'));
  const now = h('p', { class: 'note' });
  const shell = createShell(ctx, 'lineup.title', [now, h('div', { class: 'cols' }, slots.col, actions.col)], 'roster.hint');
  let selected = 0;
  let menu = null;
  const names = (ids) => ids.map((id) => rosterLabel(state.roster, roster.memberById(state.roster, id))).join(t('prep.listSep'));
  const close = () => { shell.remove(); onClose(); };
  const apply = (result, key) => {
    if (!result.ok) { shell.say(t('roster.err.' + result.reason, { max: state.roster.team.length }), true); return false; }
    state.roster = result.roster;
    shell.say(t(key, { n: selected + 1 }));
    return true;
  };

  menu = new ZoneMenu([
    {
      el: slots.list,
      getItems: () => state.roster.lineups.map((lineup, i) => ({
        left: t('lineup.slot', { n: i + 1 }),
        right: lineup ? names(lineup) : t('lineup.empty'),
        muted: !lineup,
        slot: i,
        onConfirm: () => { selected = i; menu.setFocus(1, 0); }
      }))
    },
    {
      el: actions.list,
      getItems: () => [
        { left: t('lineup.use'), onConfirm: () => apply(roster.useLineup(state.roster, selected), 'lineup.msg.used') },
        { left: t('lineup.save'), onConfirm: () => apply(roster.saveLineup(state.roster, selected), 'lineup.msg.saved') },
        { left: t('common.back'), onConfirm: close }
      ]
    }
  ], {
    afterRender: () => { now.textContent = t('lineup.current', { list: names(state.roster.team) }); },
    onFocus: (zi, item) => { if (zi === 0 && item && item.slot !== undefined) selected = item.slot; },
    onCancel: () => { if (menu.zi === 1) menu.setFocus(0, selected); else close(); }
  });
}