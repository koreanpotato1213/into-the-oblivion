// Choosing who steps into the light, when two companions are waiting on the bench.

import { h } from './dom.js';
import { t } from '../core/i18n.js';
import { ZoneMenu, createShell, column } from './zonemenu.js';
import { memberLabel } from './member-label.js';

export function openSwapMenu(ctx, run, choices, { perform, onClose }) {
  const list = column('');
  const shell = createShell(ctx, 'swap.title', [h('div', { class: 'cols swap-cols' }, list.col)], 'menu.confirm.hint');
  const close = () => { shell.remove(); onClose(); };
  new ZoneMenu([{
    el: list.list,
    getItems: () => choices.map((i) => ({
      left: memberLabel(run.team[i]),
      right: t('swap.hp', { cur: run.team[i].hp, max: run.team[i].maxHp }),
      onConfirm: () => { shell.remove(); onClose(); perform({ type: 'swap', to: i }); }
    }))
  }], { onCancel: close });
}