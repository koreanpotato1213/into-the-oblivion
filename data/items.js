// Item definitions. Numbers come from balance.js. Names live here (ko/en) and are
// exposed to the UI as strings.js keys 'item.<id>' so all on-screen text still goes
// through i18n. `effect` is data only; systems (combat, dungeon) interpret it later.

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

export const CATEGORIES = ['food', 'healing', 'pp', 'revive', 'tactical', 'valuables'];

export const ITEMS = Object.freeze([
  // Food
  def('apple', 'food', 'Apple', '사과', { type: 'restoreHunger', amount: B.apple.hunger }),
  def('big_apple', 'food', 'Big Apple', '큰 사과', { type: 'restoreHunger', amount: B.big_apple.hunger }),
  // Healing
  def('berry', 'healing', 'Berry', '열매', { type: 'heal', amount: B.berry.heal }),
  // PP
  def('ether', 'pp', 'Ether', '에테르', { type: 'restorePP', amount: B.ether.pp, target: 'one' }),
  def('elixir', 'pp', 'Elixir', '엘릭서', { type: 'restorePP', amount: 'all', target: 'all' }),
  // Revive
  def('revive_seed', 'revive', 'Revive Seed', '부활의 씨앗', { type: 'autoRevive', hpPercent: B.revive_seed.reviveHpPercent }),
  // Tactical
  def('escape_orb', 'tactical', 'Escape Orb', '탈출 구슬', { type: 'leaveDungeon', keepItems: true }),
  def('blast_seed', 'tactical', 'Blast Seed', '폭발 씨앗', { type: 'damageFront', damage: B.blast_seed.damage, range: B.blast_seed.range }),
  def('sleep_orb', 'tactical', 'Sleep Orb', '수면 구슬', { type: 'sleepRoom', turns: B.sleep_orb.sleepTurns }),
  def('throw_stone', 'tactical', 'Throw Stone', '던지는 돌', { type: 'throw', damage: B.throw_stone.damage, range: B.throw_stone.range }),
  // Valuables (sell only)
  def('gold_nugget', 'valuables', 'Gold Nugget', '금덩이'),
  def('shiny_gem', 'valuables', 'Shiny Gem', '반짝이는 보석')
]);

export const ITEM_BY_ID = Object.freeze(Object.fromEntries(ITEMS.map((i) => [i.id, i])));
