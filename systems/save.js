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
import { loseAllOnDefeat } from './inventory.js';
import { PASSIVE_IDS } from '../data/growth.js';
import { BESTIARY_IDS } from '../data/species.js';
import { isValidRoster, upgradeRoster } from './roster.js';
import { createBoard, isValidBoard, jobById, resolveJob } from './jobs.js';
import { createStory, isValidStory, storyJob, isUnlocked, unlockedDungeons, STORY_JOB_ID } from './story.js';
import { DUNGEON_BY_ID } from '../data/dungeons.js';
import { SUSPEND_VERSION } from './suspend.js';

export const SAVE_VERSION = 3;

export function snapshot(game, extra = {}) {
  return {
    v: SAVE_VERSION,
    name: game.name,
    seed: game.seed,
    runCount: game.runCount,
    roster: game.roster,
    destination: game.destination,
    inventory: game.inventory,
    job: game.job,                 // the accepted job's id, or null
    board: game.board,             // the Plea Post (with your rank points)
    story: game.story,             // how far the story is
    visitors: game.visitors,       // companions visiting from Farlamp until your next dungeon
    passives: game.passives,       // team passives claimed at the Training Yard
    bestiary: game.bestiary,       // species defeated at least once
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

export const acceptedJobOf = (save) => {
  if (save.job === null) return null;
  return save.job === STORY_JOB_ID ? storyJob(save.story) : jobById(save.board, save.job);
};

// an accepted job must exist and lead somewhere the story has opened
function validJob(d) {
  const job = acceptedJobOf(d);
  return job && isUnlocked(d.story, job.dungeon) ? d.job : null;
}

// Parse stored text. Returns a clean save, or null if there is none or it cannot be used.
export function parseSave(text) {
  if (!text) return null;
  let d;
  try { d = JSON.parse(text); } catch (e) { return null; }
  // Older saves keep your name, items, money, presets and companions. A version 1 save has no
  // companions yet (you choose a starter). Jobs from before the new Plea Post are dropped, and so is
  // a run that cannot be rebuilt: no penalty for either.
  if (d && (d.v === 1 || d.v === 2) && typeof d.seed === 'string') {
    d = { ...d, v: SAVE_VERSION, roster: d.v === 1 ? null : upgradeRoster(d.roster), job: null, board: createBoard(d.seed), runInProgress: false, suspend: null };
  }
  // A run suspended by an older version of the game cannot be rebuilt: drop it without penalty.
  if (d && d.suspend && d.suspend.v !== SUSPEND_VERSION) d = { ...d, suspend: null, runInProgress: false };
  // saves made before growth: companions start at level 1; your rank so far counts for milestones
  if (d && d.roster) d = { ...d, roster: upgradeRoster(d.roster) };
  // (the best rank can never be below the current one: repair it instead of refusing the save)
  if (d && d.board && !(d.board.bestRank >= d.board.rank)) d = { ...d, board: { ...d.board, bestRank: d.board.rank } };
  if (d && d.roster !== null && !isValidRoster(d.roster)) return null;
  if (d && !isValidBoard(d.board)) return null;
  // saves made before the story: it starts at the beginning
  if (d && d.story === undefined) d = { ...d, story: createStory() };
  if (d && !isValidStory(d.story)) return null;
  if (!d || d.v !== SAVE_VERSION || typeof d.name !== 'string' || typeof d.seed !== 'string' || !isCount(d.runCount) || !validInventory(d.inventory)) return null;
  const presets = Array.from({ length: BALANCE.prep.maxPresets }, (_, i) => {
    const p = Array.isArray(d.presets) ? d.presets[i] : null;
    return p ? { name: String(p.name || '').slice(0, BALANCE.prep.nameMaxLength), items: cleanEntries(p.items) } : null;
  });
  return {
    ...d,
    job: validJob(d),
    passives: Array.isArray(d.passives) ? PASSIVE_IDS.filter((id) => d.passives.includes(id)) : [],
    bestiary: Array.isArray(d.bestiary) ? BESTIARY_IDS.filter((id) => d.bestiary.includes(id)) : [],
    visitors: Array.isArray(d.visitors) && d.roster ? d.visitors.filter((id) => d.roster.departed.some((m) => m.id === id)).slice(0, BALANCE.visitors.max) : [],
    // a run that is still going keeps its dungeon; otherwise only an open one can be chosen
    destination: DUNGEON_BY_ID[d.destination] && (d.runInProgress || isUnlocked(d.story, d.destination)) ? d.destination : unlockedDungeons(d.story).slice(-1)[0],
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

// The save after an abandoned run: Satchel and wallet are gone, Storage and bank are safe. It counts
// as a failure, so a job in that dungeon fails too.
export function applyLostRun(save) {
  const r = loseAllOnDefeat(save.inventory);
  const accepted = acceptedJobOf(save);
  const failedJob = accepted && accepted.dungeon === save.destination ? accepted : null;
  const resolved = resolveJob(save.board, save.seed, failedJob, 'failure');
  return {
    // a failed story job stays on the Plea Post (and stays accepted)
    save: { ...save, inventory: r.state, board: resolved.board, job: failedJob && !failedJob.story ? null : save.job, visitors: [], runInProgress: false, suspend: null },
    lost: { ...r.lost, failedJob, rankChange: resolved.rankChange }
  };
}
// Resuming uses the suspend save up, but the run stays "in progress".
export function consumeSuspend(save) {
  return { ...save, suspend: null, runInProgress: true };
}