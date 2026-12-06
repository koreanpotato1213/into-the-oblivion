// Storage counter: Satchel <-> Storage one item at a time, plus money in/out of the bank.

import { state } from '../core/state.js';
import { t } from '../core/i18n.js';
import { h } from './dom.js';
import { ZoneMenu, createShell, column } from './zonemenu.js';
import { ITEMS } from '../data/items.js';
import { BALANCE } from '../data/balance.js';
import { itemDetail, coins } from './meters.js';
import * as inv from '../systems/inventory.js';
import { openPresetMenu } from './preset-menu.js';
import { setControls } from './controls.js';

const COLUMNS = 4;

// opts.editOnly: opened from Enter Dungeon ("Edit inventory"): no money and no presets.
export function openStorageMenu(ctx, onClose, { editOnly = false } = {}) {
  const satchel = column(t('stat.satchel'));
  const detail = itemDetail();
  const storage = column(t('storage.storage'));
  const money = column(t('storage.money'));
  const wallet = h('p', { class: 'note' });
  const bank = h('p', { class: 'note' });
  money.col.insertBefore(h('div', {}, wallet, bank), money.list);

  const shell = createShell(ctx, editOnly ? 'prep.editInventory' : 'town.storage', [h('div', { class: 'cols storage-cols' }, satchel.col, storage.col, editOnly ? null : money.col), detail.el], 'menu.hint', null, { dim: editOnly });
  const name = (id) => t('item.' + id);
  const fmt = (n) => t('money.fmt', { n });

  // Apply an inventory result: commit new state or show the error.
  // Apply an inventory result. Returns false when refused (flashing message + error beep).
  const apply = (res, msgKey, params) => {
    if (res.ok) { state.inventory = res.state; shell.say(t(msgKey, params)); return true; }
    shell.say(t('err.' + res.reason), true);
    return false;
  };

  const step = BALANCE.money.transferStep;
  const zones = [
    {
      el: satchel.list,
      grid: COLUMNS,
      getItems: () => state.inventory.satchel.map((id, slot) => id
        ? { left: name(id), itemId: id, onConfirm: () => apply(inv.deposit(state.inventory, slot), 'msg.deposited', { name: name(id) }) }
        : { left: t('storage.emptySlot'), muted: true, cls: 'empty-slot', onConfirm: () => { shell.say(t('err.empty_slot'), true); return false; } })
    },
    {
      el: storage.list,
      grid: COLUMNS,
      emptyKey: 'storage.empty',
      getItems: () => ITEMS.filter((i) => inv.storageCount(state.inventory, i.id) > 0).map((i) => ({
        left: name(i.id),
        itemId: i.id,
        right: t('common.count', { n: inv.storageCount(state.inventory, i.id) }),
        onConfirm: () => apply(inv.withdraw(state.inventory, i.id), 'msg.withdrew', { name: name(i.id) })
      }))
    },
    {
      el: money.list,
      getItems: () => [
        // presets are made here, and only here
        { left: t('presets.title'), cls: 'primary', onConfirm: () => { shell.root.classList.add('hidden'); openPresetMenu(ctx, () => { shell.root.classList.remove('hidden'); setControls('menu.hint'); menu.activate(); menu.render(); }); } },
        {
          left: t('money.deposit', { n: step }),
          onConfirm: () => {
            const amount = Math.min(step, state.inventory.wallet);
            apply(inv.depositMoney(state.inventory, amount), 'msg.moneyDeposited', { n: fmt(amount) });
          }
        },
        {
          left: t('money.withdraw', { n: step }),
          onConfirm: () => {
            const amount = Math.min(step, state.inventory.bank);
            apply(inv.withdrawMoney(state.inventory, amount), 'msg.moneyWithdrew', { n: fmt(amount) });
          }
        }
      ]
    }
  ];
  if (editOnly) zones.pop();

  const menu = new ZoneMenu(zones, {
    afterRender: () => {
      const i = state.inventory;
      wallet.replaceChildren(coins(t('money.wallet', { n: fmt(i.wallet) })));
      bank.replaceChildren(coins(t('money.bank', { n: fmt(i.bank) })));
    },
    onFocus: (zi, item) => detail.show(item && item.itemId),
    onCancel: () => { shell.remove(); onClose(); }
  });
}
