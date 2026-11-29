// Shop counter: buy one item at a time (paid from the wallet), sell from the Toolbox.
// The Shop shows only the wallet. It does not show free Toolbox slots or Storage.

import { state } from '../core/state.js';
import { t } from '../core/i18n.js';
import { h } from './dom.js';
import { ZoneMenu, createShell, column } from './zonemenu.js';
import { ITEMS, ITEM_BY_ID } from '../data/items.js';
import * as inv from '../systems/inventory.js';

export function openShopMenu(ctx, onClose) {
  const buy = column(t('shop.buy'));
  const sell = column(t('shop.sell'));
  const wallet = h('p', { class: 'note' });

  const shell = createShell(ctx, 'town.shop', [wallet, h('div', { class: 'cols' }, buy.col, sell.col)]);
  const name = (id) => t('item.' + id);
  const fmt = (n) => t('money.fmt', { n });

  const apply = (res, msgKey, params) => {
    if (res.ok) { state.inventory = res.state; shell.say(t(msgKey, params)); return true; }
    shell.say(t('err.' + res.reason), true);
    return false;
  };

  const zones = [
    {
      el: buy.list,
      getItems: () => ITEMS.filter((i) => i.buy !== null).map((i) => ({
        left: name(i.id),
        itemId: i.id,
        right: fmt(i.buy),
        onConfirm: () => apply(inv.buy(state.inventory, i.id), 'msg.bought', { name: name(i.id), price: fmt(i.buy) })
      }))
    },
    {
      el: sell.list,
      emptyKey: 'shop.sellEmpty',
      getItems: () => state.inventory.toolbox
        .map((id, slot) => ({ id, slot }))
        .filter((e) => e.id !== null)
        .map((e) => ({
          left: name(e.id),
          itemId: e.id,
          right: fmt(ITEM_BY_ID[e.id].sell),
          onConfirm: () => apply(inv.sell(state.inventory, 'toolbox', e.slot), 'msg.sold', { name: name(e.id), price: fmt(ITEM_BY_ID[e.id].sell) })
        }))
    }
  ];

  new ZoneMenu(zones, {
    afterRender: () => { wallet.textContent = t('money.wallet', { n: fmt(state.inventory.wallet) }); },
    onCancel: () => { shell.remove(); onClose(); }
  });
}
