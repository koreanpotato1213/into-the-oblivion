// Dungeon Gate counter: confirm and enter. Version A: nothing else here.
// Version B routes through the Prep scene (placeholder for now) before the dungeon.

import { state } from '../core/state.js';
import { t } from '../core/i18n.js';
import { h } from './dom.js';
import { ZoneMenu, createShell, column } from './zonemenu.js';

export function openGateMenu(ctx, onClose) {
  const choices = column(t('gate.ask'));
  const shell = createShell(ctx, 'town.gate', [h('div', { class: 'cols' }, choices.col)], 'menu.hintSingle');

  const close = () => { shell.remove(); onClose(); };
  const zones = [{
    el: choices.list,
    getItems: () => [
      {
        left: t('gate.enter'),
        onConfirm: () => { shell.remove(); ctx.scenes.go(state.version === 'b' ? 'prep' : 'dungeon'); }
      },
      { left: t('gate.cancel'), onConfirm: close }
    ]
  }];

  new ZoneMenu(zones, { onCancel: close });
}
