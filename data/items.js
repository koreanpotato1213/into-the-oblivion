// Item definitions. Numbers come from balance.js. Names (approved, DESIGN.md) live here and are
// exposed to the UI as strings.js keys 'item.<id>' so all on-screen text still goes through i18n.
// `effect` is data only; systems interpret it. The Sanity and ward items arrive with their mechanics.

import { BALANCE } from './balance.js';

const B = BALANCE.items;

function def(id, category, en, ko, effect = null) {
  return Object.freeze({
    id,
    category,
    name: Object.freeze({ en, ko }),
    buy: B[id].buy,      // null = not for sale
    sell: B[id].sell,
    effect
  });
}

export const CATEGORIES = ['healing', 'focus', 'revive', 'tactical', 'valuables'];

export const ITEMS = Object.freeze([
  def('mending_paste', 'healing', 'Mending Paste', '새살 고약', { type: 'heal', amount: B.mending_paste.heal }),
  def('keen_drop', 'focus', 'Keen Drop', '또렷물 한 방울', { type: 'restoreFocus', amount: B.keen_drop.focus, target: 'one' }),
  def('keen_flask', 'focus', 'Keen Flask', '또렷물 한 병', { type: 'restoreFocus', amount: 'all', target: 'all' }),
  def('ember_knot', 'revive', 'Ember Knot', '불씨 매듭', { type: 'autoRevive', hpPercent: B.ember_knot.reviveHpPercent }),
  def('home_thread', 'tactical', 'Home Thread', '귀환의 실', { type: 'leaveDungeon', keepItems: true }),
  def('flashpowder_twist', 'tactical', 'Flashpowder Twist', '번쩍 화약 봉지', { type: 'damageFront', damage: B.flashpowder_twist.damage, range: B.flashpowder_twist.range }),
  def('nodding_powder', 'tactical', 'Nodding Powder', '꾸벅 가루', { type: 'sleepRoom', turns: B.nodding_powder.sleepTurns }),
  def('sling_pebble', 'tactical', 'Sling Pebble', '팔매돌', { type: 'throw', damage: B.sling_pebble.damage, range: B.sling_pebble.range }),
  def('faded_crownpiece', 'valuables', 'Faded Crownpiece', '빛바랜 옛 금화'),
  def('starglass_shard', 'valuables', 'Starglass Shard', '별유리 조각')
]);

export const ITEM_BY_ID = Object.freeze(Object.fromEntries(ITEMS.map((i) => [i.id, i])));