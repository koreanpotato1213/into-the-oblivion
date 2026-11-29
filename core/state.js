// Global game state + startup config.
// Precedence for lang: ?lang= > saved (localStorage) > browser language.
// version: ?v= > 'a'.  seed: ?seed= > random.
// Only language and tester ID are persisted (telemetry rows have their own storage key).

import { load, save } from './storage.js';
import { Rng, randomSeedString } from './rng.js';
import * as i18n from './i18n.js';
import { LANGS } from '../data/strings.js';
import { createInventory } from '../systems/inventory.js';
import { blockOrder, planAfterRun } from '../systems/playtest.js';
import * as telemetry from '../systems/telemetry.js';
import { BALANCE } from '../data/balance.js';

export const VERSIONS = ['a', 'b'];

const params = new URLSearchParams(window.location.search);

function oneOf(value, allowed, fallback) {
  const v = String(value || '').toLowerCase();
  return allowed.includes(v) ? v : fallback;
}

function browserLang() {
  return String(navigator.language || '').toLowerCase().startsWith('ko') ? 'ko' : 'en';
}

const seedParam = (params.get('seed') || '').trim().slice(0, 32);
const initialSeed = seedParam || randomSeedString();

export const state = {
  inventory: createInventory(),   // see systems/inventory.js
  job: null,                      // accepted Job Board job id, or null
  presets: Array(BALANCE.prep.maxPresets).fill(null),  // Version B: null | { name, items:[{id,qty}] }
  lastRun: { items: [] },         // Version B: automatic "Last run" preset
  lastResult: null,               // summary of the last finished dungeon run (for the Results scene)
  lastRowIndex: null,             // position of that run's telemetry row (for the rating)
  playtest: { enabled: false, order: null, runsDone: 0, plan: 'continue' }, // plan: continue | switch | done
  lang: oneOf(params.get('lang'), LANGS, oneOf(load('lang'), LANGS, browserLang())),
  version: oneOf(params.get('v'), VERSIONS, 'a'),
  testerId: (load('testerId', '') || '').slice(0, 24),
  seed: initialSeed,
  rng: new Rng(initialSeed)
};

const listeners = new Set();
export function onStateChange(fn) { listeners.add(fn); }
function emit() { listeners.forEach(fn => fn(state)); }

export function setLanguage(code) {
  if (!LANGS.includes(code)) return;
  state.lang = code;
  save('lang', code);
  i18n.setLang(code);
  emit();
}

export function setVersion(v) {
  if (!VERSIONS.includes(v)) return;
  state.version = v;
  emit();
}

export function setTesterId(value) {
  state.testerId = String(value).trim().slice(0, 24);
  save('testerId', state.testerId);
}

export function setPlaytest(enabled) {
  state.playtest.enabled = !!enabled;
  emit();
}

// Back to the starting game state (new inventory, no job, no presets). Used by Start and when
// playtest mode switches version, so both versions begin from the same state.
function resetGame() {
  state.rng = new Rng(state.seed);
  state.inventory = createInventory();
  state.job = null;
  state.presets = Array(BALANCE.prep.maxPresets).fill(null);
  state.lastRun = { items: [] };
  state.lastResult = null;
  state.lastRowIndex = null;
}

// Called when the player presses Start: fresh state, run numbering restarts, logged.
export function startRun() {
  resetGame();
  telemetry.resetSession();
  const pt = state.playtest;
  pt.runsDone = 0;
  pt.plan = 'continue';
  pt.order = pt.enabled ? blockOrder(state.testerId) : null;
  if (pt.enabled && pt.order) state.version = pt.order[0];
  else pt.enabled = false; // playtest needs a valid tester number; the Title screen checks this first
  emit();
  console.info('[PackDelve] start', { seed: state.seed, version: state.version, lang: state.lang, testerId: state.testerId, playtest: pt.enabled ? pt.order : false });
}

// Called when a dungeon run has been recorded. Returns 'continue' | 'switch' | 'done'.
export function noteRunFinished() {
  const pt = state.playtest;
  if (!pt.enabled) return 'continue';
  pt.runsDone++;
  pt.plan = planAfterRun(pt.runsDone, BALANCE.telemetry.runsPerBlock);
  return pt.plan;
}

// Called when the player leaves the Results screen to continue. After the first block of a
// playtest, this switches to the other version and resets the game state.
export function advancePlaytest() {
  const pt = state.playtest;
  if (pt.enabled && pt.plan === 'switch') {
    state.version = pt.order[1];
    resetGame();
    pt.plan = 'continue';
    emit();
  }
}

console.info('[PackDelve] boot', { seed: state.seed, version: state.version, lang: state.lang });
