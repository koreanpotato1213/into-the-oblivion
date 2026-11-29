// The run: turn engine for one trip into the dungeon. No DOM.
// Every player action that spends a turn is followed by the enemy phase, then the death check.
//   act(run, { type: 'move', dir } | 'face', dir | 'skill', index | 'wait' | 'swap', to | 'use' | 'drop' | 'throw')
// run.outcome becomes 'defeat' | 'cleared' | 'escaped' when the run ends.
// Sanity drains and hallucinations are in mind.js.

import { BALANCE } from '../data/balance.js';
import { ITEM_BY_ID } from '../data/items.js';
import { generateFloor, populateFloor } from './dungeon-gen.js';
import { DIRS, inBounds, isFloor, roomIndexAt } from './grid.js';
import { log, emit } from './log.js';
import * as combat from './combat.js';
import * as ai from './ai.js';
import * as itemfx from './itemfx.js';
import * as inv from './inventory.js';
import * as mind from './mind.js';
import { createTeam, lead, swapTo, benchRecovery, replaceFainted, tickBuffs } from './team.js';

// The RNG for run number `runIndex` of a saved game: game seed + run number, and nothing else.
// Every entry therefore gets a new layout.
export function runRng(baseRng, runIndex) {
  return baseRng.fork('dungeon-' + runIndex);
}

// party: the team to take down, first one on the field (see team.js partyFromRoster).
export function createRun({ rng, inventory, party, job = null, cfg = BALANCE.dungeon }) {
  const run = {
    cfg, rng, inventory, job,
    team: createTeam(party), active: 0,
    floor: 0, turn: 0, kills: 0,
    rolls: 0,             // dice used so far (Multi-hit counts, hallucinations)
    wards: { firefly: 0, stopples: 0, pinFloor: 0 },   // protection from items
    phantoms: mind.createPhantoms(), warp: null,
    targetTaken: false, outcome: null, cause: null, lastDamage: null,
    log: [],
    events: [],           // feedback events for the UI (see log.js emit)
    player: { x: 0, y: 0, facing: 'down' },
    map: null, enemies: [], items: [], target: null, seen: null, visible: null
  };
  startFloor(run, 1);
  return run;
}

export function startFloor(run, n) {
  const cfg = run.cfg;
  const r = run.rng.fork('floor-' + n);   // same seed -> same floor, whatever the player did before
  run.floor = n;
  run.map = generateFloor(r.fork('map'), cfg);
  const spawn = populateFloor(run.map, r.fork('spawn'), cfg, n, n === cfg.targetFloor);
  run.enemies = spawn.enemies;
  run.items = spawn.items;
  run.target = spawn.target;
  run.phantoms = mind.createPhantoms();   // illusions do not follow you down the stairs
  run.warp = null;
  run.player.x = run.map.start.x;
  run.player.y = run.map.start.y;
  run.seen = new Uint8Array(run.map.w * run.map.h);
  run.visible = new Uint8Array(run.map.w * run.map.h);
  reveal(run);
  log(run, 'log.floorArrive', { n });
}

// Fog of war: the whole room you stand in (with its walls) plus a radius of 2 around you.
export function reveal(run) {
  const { map, player: p, seen, visible } = run;
  visible.fill(0);
  const mark = (x, y) => { if (inBounds(map, x, y)) { seen[y * map.w + x] = 1; visible[y * map.w + x] = 1; } };
  for (let y = p.y - 2; y <= p.y + 2; y++) for (let x = p.x - 2; x <= p.x + 2; x++) mark(x, y);
  const ri = roomIndexAt(map, p.x, p.y);
  if (ri >= 0) {
    const r = map.rooms[ri];
    for (let y = r.y - 1; y <= r.y + r.h; y++) for (let x = r.x - 1; x <= r.x + r.w; x++) mark(x, y);
  }
}

function move(run, dir) {
  const p = run.player;
  p.facing = dir;
  const [dx, dy] = DIRS[dir];
  const nx = p.x + dx, ny = p.y + dy;
  // just turns to face (a fake monster blocks exactly like a real one)
  if (!isFloor(run.map, nx, ny) || combat.targetAt(run, nx, ny)) return { ok: true, turn: false };
  p.x = nx; p.y = ny;
  reveal(run);
  emit(run, 'move');

  if (run.target && run.target.x === nx && run.target.y === ny) {
    run.target = null;
    run.targetTaken = true;
    log(run, 'log.targetTaken');
    emit(run, 'target');
  }

  const floorItem = run.items.find((i) => i.x === nx && i.y === ny);
  if (floorItem) {
    const r = inv.add(run.inventory, floorItem.id);
    if (r.ok) {
      run.inventory = r.state;
      run.items = run.items.filter((i) => i !== floorItem);
      log(run, 'log.pickup', { itemKey: 'item.' + floorItem.id });
      emit(run, 'pickup');
    } else {
      log(run, 'log.satchelFull');
      emit(run, 'full');
    }
  }

  if (!floorItem) mind.touchPhantomItem(run, nx, ny);

  if (nx === run.map.stairs.x && ny === run.map.stairs.y) {
    if (run.floor < run.cfg.floors) { startFloor(run, run.floor + 1); emit(run, 'stairs'); }
    else if (run.targetTaken) { run.outcome = 'cleared'; log(run, 'log.cleared'); emit(run, 'cleared'); }
    else log(run, 'log.needTarget');
  }
  return { ok: true, turn: true };
}

// An Ember Knot in the Satchel triggers BEFORE a faint: the same companion stays in at part of its HP.
// Otherwise it faints and the next one steps in for free. The run fails when all have fainted.
function checkDeath(run) {
  const p = lead(run);
  if (p.hp > 0) return;
  const slot = run.inventory.satchel.indexOf('ember_knot');
  if (slot >= 0) {
    run.inventory = inv.remove(run.inventory, slot).state;
    p.hp = Math.floor(p.maxHp * ITEM_BY_ID.ember_knot.effect.hpPercent / 100);
    log(run, 'log.reviveAuto', { itemKey: 'item.ember_knot' });
    emit(run, 'revive');
    return;
  }
  if (replaceFainted(run)) { mind.teammateFainted(run); return; }
  run.outcome = 'defeat';
  run.cause = run.lastDamage;
  log(run, 'log.defeat');
  emit(run, 'defeat');
}

// Enemies act, then the death / revive check.
function endTurn(run) {
  run.turn++;
  ai.enemyPhase(run);
  mind.sanityTurn(run);
  checkDeath(run);
  if (run.outcome) return;
  benchRecovery(run);
  tickBuffs(run);
  if (run.wards.firefly > 0) run.wards.firefly--;
  if (run.wards.stopples > 0) run.wards.stopples--;
  mind.updateHallucinations(run);
  mind.noticeSanity(run);
}

export function act(run, a) {
  if (run.outcome) return { ok: false, turn: false, reason: 'run_over' };
  let r;
  switch (a.type) {
    case 'face': run.player.facing = a.dir; return { ok: true, turn: false };
    case 'move': r = move(run, a.dir); break;
    case 'skill': r = combat.useMove(run, a.index); break;
    case 'wait': r = { ok: true, turn: true }; break;
    case 'swap': r = swapTo(run, a.to); break;
    case 'use': r = itemfx.useItem(run, a.slot, a); break;
    case 'drop': r = itemfx.dropItem(run, a.slot); break;
    case 'throw': r = itemfx.throwItem(run, a.slot); break;
    default: return { ok: false, turn: false, reason: 'unknown_action' };
  }
  if (r.ok && r.turn && !run.outcome) endTurn(run);
  return r;
}

// Turn a finished run into the new town inventory and a result summary.
//  defeat  -> loseAllOnDefeat (Satchel and wallet gone; Storage and bank kept)
//  cleared -> Satchel kept; with an accepted job: money to the wallet, the valuable to Storage
//  escaped -> Satchel kept, no reward
export function applyOutcome(run) {
  let s = run.inventory;
  const result = { outcome: run.outcome, floor: run.floor, turns: run.turn, kills: run.kills, cause: run.cause, reward: null, lost: null };
  if (run.outcome === 'defeat') {
    const r = inv.loseAllOnDefeat(s);
    s = r.state;
    result.lost = r.lost;
  } else if (run.outcome === 'cleared' && run.job) {
    s = { ...s, wallet: s.wallet + run.job.rewardMoney };
    s = inv.addToStorage(s, run.job.rewardItem).state;
    result.reward = { money: run.job.rewardMoney, item: run.job.rewardItem };
  }
  return { inventory: s, result };
}