// Preset logic for the Version B Prep screen. Pure functions, no DOM.
// A preset's items = [{ id, qty }] (never valuables), kept in catalogue order.
// applyPreset is built ONLY from systems/inventory.js (deposit, withdraw, buy), so every
// rule and price is identical to the Version A town menus.

import { ITEMS, ITEM_BY_ID } from '../data/items.js';
import * as inv from './inventory.js';

const isValuable = (id) => ITEM_BY_ID[id].category === 'valuables';
const order = (id) => ITEMS.findIndex((i) => i.id === id);
const sorted = (items) => items.filter((e) => e.qty > 0).sort((a, b) => order(a.id) - order(b.id));

export function presetTotal(items) {
  return items.reduce((sum, e) => sum + e.qty, 0);
}

// Count ids -> [{ id, n }] in catalogue order.
export function tally(ids) {
  const counts = {};
  ids.forEach((id) => { counts[id] = (counts[id] || 0) + 1; });
  return ITEMS.filter((i) => counts[i.id]).map((i) => ({ id: i.id, n: counts[i.id] }));
}

// "Save current Toolbox as preset" and the automatic "Last run": valuables are left out.
export function presetFromToolbox(state) {
  return sorted(tally(state.toolbox.filter((id) => id !== null && !isValuable(id))).map((e) => ({ id: e.id, qty: e.n })));
}

// Editor +/-. Returns { ok, items } or { ok:false, reason: 'unknown_item' | 'not_allowed' | 'preset_full' }.
export function adjustItem(items, id, delta, maxTotal) {
  if (!ITEM_BY_ID[id]) return { ok: false, reason: 'unknown_item' };
  if (isValuable(id)) return { ok: false, reason: 'not_allowed' };
  const cur = (items.find((e) => e.id === id) || { qty: 0 }).qty;
  const qty = Math.max(0, cur + delta);
  if (qty > cur && presetTotal(items) + (qty - cur) > maxTotal) return { ok: false, reason: 'preset_full' };
  return { ok: true, items: sorted([...items.filter((e) => e.id !== id), { id, qty }]) };
}

// What the Toolbox is still short of compared with a preset: [{ id, qty }].
export function shortfall(state, items) {
  const have = {};
  state.toolbox.forEach((id) => { if (id !== null) have[id] = (have[id] || 0) + 1; });
  return items.map((e) => ({ id: e.id, qty: e.qty - (have[e.id] || 0) })).filter((e) => e.qty > 0);
}

// Apply a preset, in this order:
//  1. deposit all valuables, every Toolbox item not in the preset, and any surplus copies
//  2. withdraw the preset items from Storage
//  3. buy whatever is still missing while the wallet allows (in preset order)
//  4. return a summary: { deposited[], withdrawn[], bought[{id,price}], spent, missing[{id,qty,reason}] }
// Returns { state, summary }. The input state is not modified.
export function applyPreset(inventory, items) {
  let s = inventory;
  const deposited = [], withdrawn = [], bought = [], missing = [];

  // 1. deposit
  const allowance = Object.fromEntries(items.map((e) => [e.id, e.qty]));
  inventory.toolbox.forEach((id, slot) => {
    if (id === null) return;
    if (!isValuable(id) && allowance[id] > 0) { allowance[id]--; return; } // keep this copy
    const r = inv.deposit(s, slot);
    s = r.state;
    deposited.push(id);
  });

  // 2. withdraw
  const stillNeed = {};
  for (const e of items) {
    let need = allowance[e.id];
    while (need > 0) {
      const r = inv.withdraw(s, e.id);
      if (!r.ok) break;
      s = r.state;
      withdrawn.push(e.id);
      need--;
    }
    if (need > 0) stillNeed[e.id] = need;
  }

  // 3. buy
  let spent = 0;
  for (const e of items) {
    let need = stillNeed[e.id] || 0;
    while (need > 0) {
      const r = inv.buy(s, e.id);
      if (!r.ok) { missing.push({ id: e.id, qty: need, reason: r.reason }); break; }
      s = r.state;
      bought.push({ id: e.id, price: r.price });
      spent += r.price;
      need--;
    }
  }

  return { state: s, summary: { deposited, withdrawn, bought, spent, missing } };
}
