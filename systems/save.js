// The single save slot: its shape, validation, and what "Continue" must do. No DOM, no storage
// (core/save-slot.js reads and writes it).
//
// save = { v, name, seed, runCount, inventory, job, presets, lastRun, runInProgress, suspend }
//   runInProgress  set when you enter a dungeon. Loading a save that has it, without a suspend save,
//                  counts as a FAILED run (closing or reloading cannot undo a bad run).
//   suspend        the exact run, written by "Save and quit" inside a dungeon. Used up when loaded.

import { BALANCE } from '../data/balance.js';
import { ITEM_BY_ID } from '../data/items.js';
import { JOB_BY_ID } from '../data/jobs.js';
import { loseAllOnDefeat } from './inventory.js';

export const SAVE_VERSION = 1;

export function snapshot(game, extra = {}) {
  return {
    v: SAVE_VERSION,
    name: game.name,
    seed: game.seed,
    runCount: game.runCount,
    inventory: game.inventory,
    job: game.job,
    presets: game.presets,
    lastRun: game.lastRun,
    runInProgress: false,
    suspend: null,
    ...extra
  };
}

const isCount = (n) => Number.isInteger(n) && n >= 0;
const cleanEntries = (items) => (Array.isArray(items) ? items.filter((e) => e && ITEM_BY_ID[e.id] && Number.isInteger(e.qty) && e.qty > 0).map((e) => ({ id: e.id, qty: e.qty })) : []);

function validInventory(i) {
  return !!i && Array.isArray(i.satchel) && i.satchel.length === BALANCE.satchel.slots
    && i.satchel.every((s) => s === null || !!ITEM_BY_ID[s])
    && !!i.storage && typeof i.storage === 'object'
    && Object.entries(i.storage).every(([id, n]) => !!ITEM_BY_ID[id] && Number.isInteger(n) && n > 0)
    && isCount(i.wallet) && isCount(i.bank);
}

// Parse stored text. Returns a clean save, or null if there is none or it cannot be used.
export function parseSave(text) {
  if (!text) return null;
  let d;
  try { d = JSON.parse(text); } catch (e) { return null; }
  if (!d || d.v !== SAVE_VERSION || typeof d.name !== 'string' || typeof d.seed !== 'string' || !isCount(d.runCount) || !validInventory(d.inventory)) return null;
  const presets = Array.from({ length: BALANCE.prep.maxPresets }, (_, i) => {
    const p = Array.isArray(d.presets) ? d.presets[i] : null;
    return p ? { name: String(p.name || '').slice(0, BALANCE.prep.nameMaxLength), items: cleanEntries(p.items) } : null;
  });
  return {
    ...d,
    job: d.job && JOB_BY_ID[d.job] ? d.job : null,
    presets,
    lastRun: { items: cleanEntries(d.lastRun && d.lastRun.items) },
    runInProgress: !!d.runInProgress,
    suspend: d.suspend || null
  };
}

// What Continue must do: null (no save) | 'town' | 'resume' (suspend save) | 'lost' (run abandoned)
export function loadPlan(save) {
  if (!save) return null;
  if (save.suspend) return 'resume';
  return save.runInProgress ? 'lost' : 'town';
}

// The save after an abandoned run: Satchel and wallet are gone, Storage and bank are safe.
export function applyLostRun(save) {
  const r = loseAllOnDefeat(save.inventory);
  return { save: { ...save, inventory: r.state, runInProgress: false, suspend: null }, lost: r.lost };
}

// Resuming uses the suspend save up, but the run stays "in progress".
export function consumeSuspend(save) {
  return { ...save, suspend: null, runInProgress: true };
}