// Inventory rules. Pure functions: no DOM, no globals mutated, no randomness.
// Every function takes an inventory state and returns a NEW one; the input is never changed.
//
// state = {
//   satchel: Array(slots) of itemId | null   // one item per slot, no stacking
//   storage: { [itemId]: count }              // unlimited, town only (enforced by the caller/UI)
//   wallet:  number                           // carried into the dungeon
//   bank:    number                           // stored safely
// }
//
// Each action returns { ok: true, state, ...extras } or { ok: false, reason }.
// Reasons: unknown_item, not_for_sale, satchel_full, not_enough_money, invalid_slot,
//          empty_slot, not_in_storage, invalid_amount, invalid_source.

import { BALANCE } from '../data/balance.js';
import { ITEM_BY_ID } from '../data/items.js';

const ok = (state, extra) => ({ ok: true, state, ...extra });
const fail = (reason) => ({ ok: false, reason });

export function createInventory(balance = BALANCE) {
  return {
    satchel: Array(balance.satchel.slots).fill(null),
    storage: { ...balance.startStorage },
    wallet: balance.money.startWallet,
    bank: balance.money.startBank
  };
}

export function isFull(state) {
  return state.satchel.every((slot) => slot !== null);
}

export function freeSlots(state) {
  return state.satchel.filter((slot) => slot === null).length;
}

export function storageCount(state, itemId) {
  return state.storage[itemId] || 0;
}

const validSlot = (state, slot) => Number.isInteger(slot) && slot >= 0 && slot < state.satchel.length;

function withStorage(storage, itemId, delta) {
  const next = { ...storage };
  const n = (next[itemId] || 0) + delta;
  if (n > 0) next[itemId] = n; else delete next[itemId];
  return next;
}

// Put an item into the first empty Satchel slot (pick-up).
export function add(state, itemId) {
  if (!ITEM_BY_ID[itemId]) return fail('unknown_item');
  const slot = state.satchel.indexOf(null);
  if (slot === -1) return fail('satchel_full');
  const satchel = state.satchel.slice();
  satchel[slot] = itemId;
  return ok({ ...state, satchel }, { slot });
}

// Take the item out of a Satchel slot and discard it (use, drop, throw).
export function remove(state, slot) {
  if (!validSlot(state, slot)) return fail('invalid_slot');
  const itemId = state.satchel[slot];
  if (itemId === null) return fail('empty_slot');
  const satchel = state.satchel.slice();
  satchel[slot] = null;
  return ok({ ...state, satchel }, { itemId });
}

// Satchel slot -> Storage.
export function deposit(state, slot) {
  const r = remove(state, slot);
  if (!r.ok) return r;
  return ok({ ...r.state, storage: withStorage(state.storage, r.itemId, 1) }, { itemId: r.itemId });
}

// Storage -> first empty Satchel slot.
export function withdraw(state, itemId) {
  if (storageCount(state, itemId) < 1) return fail('not_in_storage');
  const r = add(state, itemId);
  if (!r.ok) return r;
  return ok({ ...r.state, storage: withStorage(state.storage, itemId, -1) }, { slot: r.slot });
}

// Pay from the wallet; the item goes into the Satchel. Blocked when the Satchel is full.
export function buy(state, itemId) {
  const item = ITEM_BY_ID[itemId];
  if (!item) return fail('unknown_item');
  if (item.buy === null) return fail('not_for_sale');
  if (isFull(state)) return fail('satchel_full');
  if (state.wallet < item.buy) return fail('not_enough_money');
  const r = add(state, itemId);
  return ok({ ...r.state, wallet: state.wallet - item.buy }, { slot: r.slot, price: item.buy });
}

// Sell one item; the money goes to the wallet.
//   from 'satchel': ref = slot index      from 'storage': ref = itemId
export function sell(state, from, ref) {
  let itemId;
  let next;
  if (from === 'satchel') {
    const r = remove(state, ref);
    if (!r.ok) return r;
    itemId = r.itemId;
    next = r.state;
  } else if (from === 'storage') {
    if (!ITEM_BY_ID[ref]) return fail('unknown_item');
    if (storageCount(state, ref) < 1) return fail('not_in_storage');
    itemId = ref;
    next = { ...state, storage: withStorage(state.storage, ref, -1) };
  } else {
    return fail('invalid_source');
  }
  const price = ITEM_BY_ID[itemId].sell;
  return ok({ ...next, wallet: next.wallet + price }, { itemId, price });
}

// Wallet <-> bank transfers (the brief has a bank but no way to fill it; see DECISIONS D-013).
export function depositMoney(state, amount) {
  if (!Number.isInteger(amount) || amount <= 0) return fail('invalid_amount');
  if (amount > state.wallet) return fail('not_enough_money');
  return ok({ ...state, wallet: state.wallet - amount, bank: state.bank + amount });
}

export function withdrawMoney(state, amount) {
  if (!Number.isInteger(amount) || amount <= 0) return fail('invalid_amount');
  if (amount > state.bank) return fail('not_enough_money');
  return ok({ ...state, wallet: state.wallet + amount, bank: state.bank - amount });
}

// Put items straight into Storage (job rewards).
export function addToStorage(state, itemId, n = 1) {
  if (!ITEM_BY_ID[itemId]) return fail('unknown_item');
  return ok({ ...state, storage: withStorage(state.storage, itemId, n) });
}

// Defeat in the dungeon: lose ALL Satchel items and ALL wallet money.
// Storage and bank are untouched. (The Ember Knot and Home Thread are handled by the
// combat/dungeon systems BEFORE this is called.)
export function loseAllOnDefeat(state) {
  const items = state.satchel.filter((slot) => slot !== null);
  return ok(
    { ...state, satchel: Array(state.satchel.length).fill(null), wallet: 0 },
    { lost: { items, money: state.wallet } }
  );
}
