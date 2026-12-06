// Item definitions. Numbers come from balance.js. Names (approved, DESIGN.md) live here and are
// exposed to the UI as strings.js keys 'item.<id>' so all on-screen text still goes through i18n.
// `effect` is data only; systems interpret it.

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

export const CATEGORIES = ['healing', 'focus', 'revive', 'sanity', 'ward', 'tactical', 'valuables'];

export const ITEMS = Object.freeze([
  def('mending_paste', 'healing', 'Mending Paste', '새살 고약', { type: 'heal', amount: B.mending_paste.heal }),
  def('keen_drop', 'focus', 'Keen Drop', '또렷물 한 방울', { type: 'restoreFocus', amount: B.keen_drop.focus, target: 'one' }),
  def('keen_flask', 'focus', 'Keen Flask', '또렷물 한 병', { type: 'restoreFocus', amount: 'all', target: 'all' }),
  def('ember_knot', 'revive', 'Ember Knot', '불씨 매듭', { type: 'autoRevive', hpPercent: B.ember_knot.reviveHpPercent }),
  def('hearth_brew', 'sanity', 'Hearth Brew', '화롯가 차', { type: 'restoreSanity', amount: B.hearth_brew.sanity }),
  def('keepsake_locket', 'sanity', 'Keepsake Locket', '추억 목걸이', { type: 'restoreSanity', amount: B.keepsake_locket.sanity }),
  def('firefly_jar', 'ward', 'Firefly Jar', '반딧불 병', { type: 'ward', ward: 'firefly', turns: B.firefly_jar.wardTurns }),
  def('wax_stopples', 'ward', 'Wax Stopples', '밀랍 귀막이', { type: 'ward', ward: 'stopples', turns: B.wax_stopples.wardTurns }),
  def('steadfast_pin', 'ward', 'Steadfast Pin', '담력 핀', { type: 'ward', ward: 'pin' }),
  def('home_thread', 'tactical', 'Home Thread', '귀환의 실', { type: 'leaveDungeon', keepItems: true }),
  def('flashpowder_twist', 'tactical', 'Flashpowder Twist', '번쩍 화약 봉지', { type: 'damageFront', damage: B.flashpowder_twist.damage, range: B.flashpowder_twist.range }),
  def('nodding_powder', 'tactical', 'Nodding Powder', '꾸벅 가루', { type: 'sleepRoom', turns: B.nodding_powder.sleepTurns }),
  def('sling_pebble', 'tactical', 'Sling Pebble', '팔매돌', { type: 'throw', damage: B.sling_pebble.damage, range: B.sling_pebble.range }),
  def('faded_crownpiece', 'valuables', 'Faded Crownpiece', '빛바랜 옛 금화'),
  def('starglass_shard', 'valuables', 'Starglass Shard', '별유리 조각'),
  def('parcel', 'valuables', 'Parcel', '소포')
]);

export const ITEM_BY_ID = Object.freeze(Object.fromEntries(ITEMS.map((i) => [i.id, i])));