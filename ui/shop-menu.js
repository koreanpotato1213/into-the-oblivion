// Shop counter: buy one item at a time (paid from the wallet), sell from the Satchel.
// The Shop shows only the wallet. It does not show free Satchel slots or Storage.

import { state } from '../core/state.js';
import { t } from '../core/i18n.js';
import { h } from './dom.js';
import { ZoneMenu, createShell, column } from './zonemenu.js';
import { ITEMS, ITEM_BY_ID } from '../data/items.js';
import { itemDetail, coins } from './meters.js';
import * as inv from '../systems/inventory.js';

const COLUMNS = 4;

export function openShopMenu(ctx, onClose) {
  const buy = column(t('shop.buy'));
  const sell = column(t('shop.sell'));
  const wallet = h('p', { class: 'note' });
  const detail = itemDetail();

  const shell = createShell(ctx, 'town.shop', [wallet, h('div', { class: 'cols' }, buy.col, sell.col), detail.el]);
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
      grid: COLUMNS,
      getItems: () => ITEMS.filter((i) => i.buy !== null).map((i) => ({
        left: name(i.id),
        itemId: i.id,
        cls: 'priced',
        right: fmt(i.buy),
        onConfirm: () => apply(inv.buy(state.inventory, i.id), 'msg.bought', { name: name(i.id), price: fmt(i.buy) })
      }))
    },
    {
      el: sell.list,
      grid: COLUMNS,
      emptyKey: 'shop.sellEmpty',
      getItems: () => state.inventory.satchel
        .map((id, slot) => ({ id, slot }))
        .filter((e) => e.id !== null)
        .map((e) => ({
          left: name(e.id),
          itemId: e.id,
          cls: 'priced',
          right: fmt(ITEM_BY_ID[e.id].sell),
          onConfirm: () => apply(inv.sell(state.inventory, 'satchel', e.slot), 'msg.sold', { name: name(e.id), price: fmt(ITEM_BY_ID[e.id].sell) })
        }))
    }
  ];

  new ZoneMenu(zones, {
    afterRender: () => { wallet.replaceChildren(coins(t('money.wallet', { n: fmt(state.inventory.wallet) }))); },
    onFocus: (zi, item) => detail.show(item && item.itemId),
    onCancel: () => { shell.remove(); onClose(); }
  });
}
