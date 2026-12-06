// The Satchel in the dungeon (I or Tab): a slim panel at the side, so the map stays in view.
// Pick an item from the pictures, then Use / Throw / Drop. Those spend the turn (the panel closes);
// an action that does not spend a turn (e.g. "cannot use") also closes it so its message is visible.

import { t } from '../core/i18n.js';
import { h } from './dom.js';
import { ZoneMenu, createShell, column } from './zonemenu.js';
import { lead } from '../systems/team.js';
import { icon } from './icon.js';
import { itemDetail, ticks } from './meters.js';

const COLUMNS = 4;

// perform(action) runs run actions and returns the result; onClose() hands control back to the dungeon.
export function openSatchelMenu(ctx, run, { perform, onClose }) {
  const items = h('div', { class: 'list' });
  const actions = column('');
  const detail = itemDetail();
  const shell = createShell(ctx, 'stat.satchel', [items, detail.el, actions.col], 'satchel.hint', null, { narrow: true, sign: icon('bag', 3) });

  let picked = null;        // Satchel slot being acted on
  let choosingMove = false; // Keen Drop: which move to restore?
  const name = (id) => t('item.' + id);
  const close = () => { shell.remove(); onClose(); };
  const finish = (res) => { if (res && res.needs === 'move') { choosingMove = true; menu.setFocus(1, 0); } else close(); };

  const zones = [
    {
      el: items,
      grid: COLUMNS,
      getItems: () => run.inventory.satchel.map((id, slot) => id
        ? { left: name(id), itemId: id, cls: slot === picked ? 'picked' : '', onConfirm: () => { picked = slot; choosingMove = false; menu.setFocus(1, 0); } }
        : { left: t('storage.emptySlot'), muted: true, cls: 'empty-slot' })
    },
    {
      el: actions.list,
      emptyKey: 'tbmenu.pick',
      getItems: () => {
        if (picked === null || !run.inventory.satchel[picked]) return [];
        if (choosingMove) {
          return lead(run).moves.map((m) => ({
            left: t('move.' + m),
            right: ticks(lead(run).focus[m], lead(run).maxFocus[m]),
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

  let menu = null;   // the lists draw once while the menu is being built
  menu = new ZoneMenu(zones, {
    afterRender: () => { actions.title.textContent = choosingMove ? t('tbmenu.pickMove') : ''; },
    onFocus: (zi, item) => { if (zi === 0) detail.show(item && item.itemId); else if (picked !== null) detail.show(run.inventory.satchel[picked]); },
    onSatchel: () => close(),
    onCancel: () => {
      if (menu.zi === 1) { choosingMove = false; menu.setFocus(0, picked === null ? 0 : picked); menu.render(); } else close();
    }
  });
}