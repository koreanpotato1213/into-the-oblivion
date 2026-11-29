// Storage counter: Toolbox <-> Storage one item at a time, plus money in/out of the bank.
// Version A friction: this is the only place items move between Toolbox and Storage.

import { state } from '../core/state.js';
import { t } from '../core/i18n.js';
import { h } from './dom.js';
import { ZoneMenu, createShell, column } from './zonemenu.js';
import { ITEMS } from '../data/items.js';
import { BALANCE } from '../data/balance.js';
import * as inv from '../systems/inventory.js';

export function openStorageMenu(ctx, onClose) {
  const toolbox = column('');
  const storage = column(t('storage.storage'));
  const money = column(t('storage.money'));
  const wallet = h('p', { class: 'note' });
  const bank = h('p', { class: 'note' });
  money.col.insertBefore(h('div', {}, wallet, bank), money.list);

  const shell = createShell(ctx, 'town.storage', [h('div', { class: 'cols' }, toolbox.col, storage.col, money.col)]);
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
      el: toolbox.list,
      getItems: () => state.inventory.toolbox.map((id, slot) => id
        ? { left: name(id), itemId: id, onConfirm: () => apply(inv.deposit(state.inventory, slot), 'msg.deposited', { name: name(id) }) }
        : { left: t('storage.emptySlot'), muted: true, onConfirm: () => { shell.say(t('err.empty_slot'), true); return false; } })
    },
    {
      el: storage.list,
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

  new ZoneMenu(zones, {
    afterRender: () => {
      const i = state.inventory;
      toolbox.title.textContent = t('storage.toolbox', { used: i.toolbox.length - inv.freeSlots(i), total: i.toolbox.length });
      wallet.textContent = t('money.wallet', { n: fmt(i.wallet) });
      bank.textContent = t('money.bank', { n: fmt(i.bank) });
    },
    onCancel: () => { shell.remove(); onClose(); }
  });
}
