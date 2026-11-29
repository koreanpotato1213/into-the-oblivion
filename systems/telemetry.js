// Telemetry: one row per run, kept in localStorage (all access try/catch via core/storage.js).
// If storage is unavailable, rows are kept in memory so the game and the Data screen still work.
// No DOM except installInputCounters() (window listeners). No network.
//
// Prep clock: starts when the player first leaves Home (run 1) or when the previous Results
// screen is dismissed (later runs), and stops when the dungeon is entered. While it runs we count
// key presses (not auto-repeat) and clicks, counter menus opened, preset Applies and preset edits.
// The press that starts the clock is not counted.

import { load, save } from '../core/storage.js';
import { ITEM_BY_ID } from '../data/items.js';

export const COLUMNS = [
  'tester_id', 'version', 'lang', 'seed', 'run_index',
  'prep_seconds', 'prep_inputs', 'menus_opened', 'preset_applies', 'preset_edits',
  'toolbox_at_entry', 'missing_food_or_pp_at_entry',
  'outcome', 'floor_reached', 'turns', 'ran_out_of', 'items_lost', 'rating'
];

const STORAGE_KEY = 'telemetry';
const OUTCOME_LABEL = { cleared: 'cleared', defeat: 'defeated', escaped: 'escaped' };

let rows = null;
let persistent = true;
const session = { runIndex: 0 };
let prep = null; // { t0, inputs, menus, applies, edits } while the prep clock runs

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

function ensureLoaded() {
  if (rows) return;
  try {
    const raw = load(STORAGE_KEY, null);
    rows = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(rows)) rows = [];
  } catch (e) {
    rows = [];
  }
}

function persist() {
  persistent = save(STORAGE_KEY, JSON.stringify(rows));
}

// ---- session / prep clock ------------------------------------------------

// A new playthrough (Start pressed): run numbering restarts and any running prep clock is dropped.
export function resetSession() {
  session.runIndex = 0;
  prep = null;
}

export function peekRunIndex() { return session.runIndex + 1; }

export function startPrep() { if (!prep) prep = { t0: now(), inputs: 0, menus: 0, applies: 0, edits: 0 }; }
export function isPrepActive() { return prep !== null; }
export function noteMenuOpened() { if (prep) prep.menus++; }
export function notePresetApply() { if (prep) prep.applies++; }
export function notePresetEdit() { if (prep) prep.edits++; }

// Stop the clock (dungeon entered). Returns the numbers for the row.
export function endPrep() {
  const p = prep;
  prep = null;
  if (!p) return { seconds: 0, inputs: 0, menus: 0, applies: 0, edits: 0 };
  return { seconds: Math.round((now() - p.t0) / 100) / 10, inputs: p.inputs, menus: p.menus, applies: p.applies, edits: p.edits };
}

export function installInputCounters() {
  window.addEventListener('keydown', (e) => { if (prep && !e.repeat) prep.inputs++; }, true);
  window.addEventListener('click', () => { if (prep) prep.inputs++; }, true);
}

// ---- rows ----------------------------------------------------------------

// true if the Toolbox has no food item OR no PP-restoring item
export function missingFoodOrPP(toolbox) {
  const has = (category) => toolbox.some((id) => id && ITEM_BY_ID[id] && ITEM_BY_ID[id].category === category);
  return !has('food') || !has('pp');
}

// 'none' | 'food' | 'pp' | 'both' from the run's flags
export function ranOutOf(flags) {
  if (flags.food && flags.pp) return 'both';
  return flags.food ? 'food' : flags.pp ? 'pp' : 'none';
}

export function buildRow({ testerId, version, lang, seed, runIndex, prep: p, toolbox, result }) {
  return {
    tester_id: testerId || '',
    version,
    lang,
    seed,
    run_index: runIndex,
    prep_seconds: p.seconds,
    prep_inputs: p.inputs,
    menus_opened: p.menus,
    preset_applies: p.applies,
    preset_edits: p.edits,
    toolbox_at_entry: toolbox.filter(Boolean).join('|'),
    missing_food_or_pp_at_entry: missingFoodOrPP(toolbox),
    outcome: OUTCOME_LABEL[result.outcome] || result.outcome,
    floor_reached: result.floor,
    turns: result.turns,
    ran_out_of: result.ranOutOf,
    items_lost: result.itemsLost,
    rating: ''
  };
}

// Append the row for a finished run. Returns its position (for setRating).
export function recordRun(input) {
  ensureLoaded();
  session.runIndex++;
  rows.push(buildRow({ ...input, runIndex: session.runIndex }));
  persist();
  return rows.length - 1;
}

export function setRating(position, rating) {
  ensureLoaded();
  if (!rows[position]) return false;
  rows[position].rating = rating;
  persist();
  return true;
}

export function getRows() { ensureLoaded(); return rows.slice(); }
export function isPersistent() { return persistent; }

export function clearRows() {
  rows = [];
  persist();
}

// ---- CSV -----------------------------------------------------------------

const cell = (v) => {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

// UTF-8 with a BOM so Excel opens Korean text correctly. CRLF line endings.
export function toCsv(list = getRows()) {
  const lines = [COLUMNS.join(',')];
  for (const r of list) lines.push(COLUMNS.map((c) => cell(r[c])).join(','));
  return '﻿' + lines.join('\r\n') + '\r\n';
}
