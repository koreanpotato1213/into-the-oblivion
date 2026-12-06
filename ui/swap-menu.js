// Choosing who steps into the light, when two companions are waiting on the bench (side panel).

import { h } from './dom.js';
import { t } from '../core/i18n.js';
import { ZoneMenu, createShell, column } from './zonemenu.js';
import { memberLabel } from './member-label.js';
import { portrait } from './portrait.js';
import { bar } from './meters.js';
import { BALANCE } from '../data/balance.js';

export function openSwapMenu(ctx, run, choices, { perform, onClose }) {
  const list = column('');
  const shell = createShell(ctx, 'swap.title', [h('div', { class: 'cols swap-cols' }, list.col)], 'menu.confirm.hint', null, { narrow: true });
  const close = () => { shell.remove(); onClose(); };
  new ZoneMenu([{
    el: list.list,
    getItems: () => choices.map((i) => ({
      left: memberLabel(run.team[i]),
      art: portrait(run.team[i].species, 48),
      right: h('span', { class: 'swap-bars' },
        bar('hp', { sign: 'heart', label: t('stat.hp') }).set(run.team[i].hp, run.team[i].maxHp).el,
        bar('sanity', { sign: 'mind', label: t('stat.sanity') }).set(run.team[i].sanity, BALANCE.team.sanityMax).el),
      onConfirm: () => { shell.remove(); onClose(); perform({ type: 'swap', to: i }); }
    }))
  }], { onCancel: close });
}