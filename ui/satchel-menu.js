// In-dungeon Satchel menu (I or Tab): pick an item, then Use / Throw / Drop.
// Shows only the Satchel. Using, throwing or dropping spends the player's turn (the menu closes);
// an action that does not spend a turn (e.g. "cannot use") also closes it so the log message is visible.

import { t } from '../core/i18n.js';
import { h } from './dom.js';
import { ZoneMenu, createShell, column } from './zonemenu.js';
import { MOVES, MOVE_IDS } from '../data/moves.js';
import * as inv from '../systems/inventory.js';
import { lead } from '../systems/team.js';

// perform(action) runs run actions and returns the result; onClose() hands control back to the dungeon.
export function openSatchelMenu(ctx, run, { perform, onClose }) {
  const items = column('');
  const actions = column(t('tbmenu.actions'));
  const shell = createShell(ctx, 'dungeon.satchel', [h('div', { class: 'cols' }, items.col, actions.col)], 'satchel.hint',
    t('dungeon.satchel', { used: 0, total: 0 }));
  const title = shell.root.querySelector('h2');

  let picked = null;        // Satchel slot being acted on
  let choosingMove = false; // Keen Drop: which move to restore?
  const name = (id) => t('item.' + id);
  const close = () => { shell.remove(); onClose(); };
  const finish = (res) => { if (res && res.needs === 'move') { choosingMove = true; menu.setFocus(1, 0); } else close(); };

  const zones = [
    {
      el: items.list,
      getItems: () => run.inventory.satchel.map((id, slot) => id
        ? { left: name(id), itemId: id, onConfirm: () => { picked = slot; choosingMove = false; menu.setFocus(1, 0); } }
        : { left: t('storage.emptySlot'), muted: true })
    },
    {
      el: actions.list,
      emptyKey: 'tbmenu.pick',
      getItems: () => {
        if (picked === null || !run.inventory.satchel[picked]) return [];
        if (choosingMove) {
          return MOVE_IDS.map((m) => ({
            left: t('move.' + m),
            right: `${lead(run).focus[m]}/${MOVES[m].maxFocus}`,
            onConfirm: () => finish(perform({ type: 'use', slot: picked, move: m }))
          }));
        }
        return [
          { left: t('tbmenu.use'), onConfirm: () => finish(perform({ type: 'use', slot: picked })) },
          { left: t('tbmenu.throw'), onConfirm: () => finish(perform({ type: 'throw', slot: picked })) },
          { left: t('tbmenu.drop'), onConfirm: () => finish(perform({ type: 'drop', slot: picked })) }
        ];
      }
    }
  ];

  const menu = new ZoneMenu(zones, {
    afterRender: () => {
      const i = run.inventory;
      title.textContent = t('dungeon.satchel', { used: i.satchel.length - inv.freeSlots(i), total: i.satchel.length });
      actions.title.textContent = choosingMove ? t('tbmenu.pickMove') : t('tbmenu.actions');
    },
    onSatchel: () => close(),
    onCancel: () => {
      if (menu.zi === 1) { choosingMove = false; menu.setFocus(0, picked === null ? 0 : picked); menu.render(); } else close();
    }
  });
}
