// The single save slot: its shape, validation, and what "Continue" must do. No DOM, no storage
// (core/save-slot.js reads and writes it).
//
// save = { v, name, seed, runCount, roster, inventory, job, presets, lastRun, runInProgress, suspend }
//   roster         your companions (systems/roster.js); null only for a save made before companions existed
//   runInProgress  set when you enter a dungeon. Loading a save that has it, without a suspend save,
//                  counts as a FAILED run (closing or reloading cannot undo a bad run).
//   suspend        the exact run, written by "Save and quit" inside a dungeon. Used up when loaded.

import { BALANCE } from '../data/balance.js';
import { ITEM_BY_ID } from '../data/items.js';
import { JOB_BY_ID } from '../data/jobs.js';
import { loseAllOnDefeat } from './inventory.js';
import { isValidRoster } from './roster.js';
import { DUNGEON_BY_ID, DEFAULT_DUNGEON } from '../data/dungeons.js';
import { SUSPEND_VERSION } from './suspend.js';

export const SAVE_VERSION = 2;

export function snapshot(game, extra = {}) {
  return {
    v: SAVE_VERSION,
    name: game.name,
    seed: game.seed,
    runCount: game.runCount,
    roster: game.roster,
    destination: game.destination,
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
  // A version 1 save has no companions yet: keep everything, drop any unfinished run without
  // penalty (it cannot be resumed without a team), and let the player choose a starter.
  if (d && d.v === 1) d = { ...d, v: SAVE_VERSION, roster: null, runInProgress: false, suspend: null };
  else if (d && d.roster !== null && !isValidRoster(d.roster)) return null;
  // A run suspended by an older version of the game cannot be rebuilt: drop it without penalty.
  if (d && d.suspend && d.suspend.v !== SUSPEND_VERSION) d = { ...d, suspend: null, runInProgress: false };
  if (!d || d.v !== SAVE_VERSION || typeof d.name !== 'string' || typeof d.seed !== 'string' || !isCount(d.runCount) || !validInventory(d.inventory)) return null;
  const presets = Array.from({ length: BALANCE.prep.maxPresets }, (_, i) => {
    const p = Array.isArray(d.presets) ? d.presets[i] : null;
    return p ? { name: String(p.name || '').slice(0, BALANCE.prep.nameMaxLength), items: cleanEntries(p.items) } : null;
  });
  return {
    ...d,
    job: d.job && JOB_BY_ID[d.job] ? d.job : null,
    destination: DUNGEON_BY_ID[d.destination] ? d.destination : DEFAULT_DUNGEON,
    presets,
    lastRun: { items: cleanEntries(d.lastRun && d.lastRun.items) },
    runInProgress: !!d.runInProgress,
    suspend: d.suspend || null
  };
}

// What Continue must do: null (no save) | 'starter' (no companions yet) | 'town' |
// 'resume' (suspend save) | 'lost' (run abandoned)
export function loadPlan(save) {
  if (!save) return null;
  if (!save.roster) return 'starter';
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