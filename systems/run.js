// The run: turn engine for one trip into the dungeon. No DOM.
// Every player action that spends a turn is followed by the enemy phase, then the hunger tick.
//   act(run, { type: 'move', dir } | 'face' | 'strike' | 'wave' | 'wait' | 'use' | 'drop' | 'throw' ...)
// run.outcome becomes 'defeat' | 'cleared' | 'escaped' when the run ends.

import { BALANCE } from '../data/balance.js';
import { ITEM_BY_ID } from '../data/items.js';
import { MOVES, MOVE_IDS } from '../data/moves.js';
import { generateFloor, populateFloor } from './dungeon-gen.js';
import { DIRS, inBounds, isFloor, roomIndexAt } from './grid.js';
import { log, emit } from './log.js';
import * as combat from './combat.js';
import * as ai from './ai.js';
import * as itemfx from './itemfx.js';
import * as inv from './inventory.js';

// The RNG for run number `runIndex` of a session: seed + run number, and nothing else.
// (The game version, A or B, must never influence the dungeon: tests/run.mjs checks this.)
export function runRng(baseRng, runIndex) {
  return baseRng.fork('dungeon-' + runIndex);
}

export function createRun({ rng, inventory, job = null, cfg = BALANCE.dungeon }) {
  const pc = cfg.player;
  const run = {
    cfg, rng, inventory, job,
    floor: 0, turn: 0, kills: 0,
    targetTaken: false, outcome: null, cause: null, lastDamage: null, starving: false,
    ranOut: { food: false, pp: false },   // food: hunger reached 0; pp: BOTH moves at 0 PP at once
    log: [],
    events: [],           // feedback events for the UI (see log.js emit)
    player: {
      x: 0, y: 0, facing: 'down',
      hp: pc.maxHp, maxHp: pc.maxHp, hunger: pc.maxHunger, maxHunger: pc.maxHunger,
      pp: Object.fromEntries(MOVE_IDS.map((m) => [m, MOVES[m].maxPP]))
    },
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
  if (!isFloor(run.map, nx, ny) || combat.enemyAt(run, nx, ny)) return { ok: true, turn: false }; // just turns to face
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
      log(run, 'log.toolboxFull');
      emit(run, 'full');
    }
  }

  if (nx === run.map.stairs.x && ny === run.map.stairs.y) {
    if (run.floor < run.cfg.floors) { startFloor(run, run.floor + 1); emit(run, 'stairs'); }
    else if (run.targetTaken) { run.outcome = 'cleared'; log(run, 'log.cleared'); emit(run, 'cleared'); }
    else log(run, 'log.needTarget');
  }
  return { ok: true, turn: true };
}

function checkDeath(run) {
  const p = run.player;
  if (p.hp > 0) return;
  const slot = run.inventory.toolbox.indexOf('revive_seed');
  if (slot >= 0) {
    run.inventory = inv.remove(run.inventory, slot).state;
    p.hp = Math.floor(p.maxHp * ITEM_BY_ID.revive_seed.effect.hpPercent / 100);
    log(run, 'log.reviveAuto');
    emit(run, 'revive');
    return;
  }
  p.hp = 0;
  run.outcome = 'defeat';
  run.cause = run.lastDamage;
  log(run, 'log.defeat');
  emit(run, 'defeat');
}

// Enemies act, then hunger ticks (0 hunger = lose HP every turn), then death/revive check.
function endTurn(run) {
  const p = run.player;
  const pc = run.cfg.player;
  run.turn++;
  ai.enemyPhase(run);
  if (run.turn % pc.hungerEveryTurns === 0) p.hunger = Math.max(0, p.hunger - pc.hungerLoss);
  if (p.hunger <= 0) {
    if (!run.starving) { run.starving = true; log(run, 'log.starving'); }
    p.hp -= pc.starveDamage;
    emit(run, 'damage');
    run.lastDamage = { src: 'starved' };
  } else {
    run.starving = false;
  }
  checkDeath(run);
}

// Telemetry flags: did the player ever starve, or have no PP left in either move?
function trackShortages(run) {
  if (run.player.hunger <= 0) run.ranOut.food = true;
  if (MOVE_IDS.every((m) => run.player.pp[m] <= 0)) run.ranOut.pp = true;
}

export function act(run, a) {
  if (run.outcome) return { ok: false, turn: false, reason: 'run_over' };
  let r;
  switch (a.type) {
    case 'face': run.player.facing = a.dir; return { ok: true, turn: false };
    case 'move': r = move(run, a.dir); break;
    case 'strike':
    case 'wave': r = combat.useMove(run, a.type); break;
    case 'wait': r = { ok: true, turn: true }; break;
    case 'use': r = itemfx.useItem(run, a.slot, a); break;
    case 'drop': r = itemfx.dropItem(run, a.slot); break;
    case 'throw': r = itemfx.throwItem(run, a.slot); break;
    default: return { ok: false, turn: false, reason: 'unknown_action' };
  }
  if (r.ok && r.turn && !run.outcome) endTurn(run);
  trackShortages(run);
  return r;
}

// Turn a finished run into the new town inventory and a result summary.
//  defeat  -> loseAllOnDefeat (Toolbox and wallet gone; Storage and bank kept)
//  cleared -> Toolbox kept; with an accepted job: money to the wallet, the valuable to Storage
//  escaped -> Toolbox kept, no reward
export function applyOutcome(run) {
  let s = run.inventory;
  const ranOutOf = run.ranOut.food && run.ranOut.pp ? 'both' : run.ranOut.food ? 'food' : run.ranOut.pp ? 'pp' : 'none';
  const result = { outcome: run.outcome, floor: run.floor, turns: run.turn, kills: run.kills, cause: run.cause, reward: null, lost: null, ranOutOf, itemsLost: 0 };
  if (run.outcome === 'defeat') {
    const r = inv.loseAllOnDefeat(s);
    s = r.state;
    result.lost = r.lost;
    result.itemsLost = r.lost.items.length;
  } else if (run.outcome === 'cleared' && run.job) {
    s = { ...s, wallet: s.wallet + run.job.rewardMoney };
    s = inv.addToStorage(s, run.job.rewardItem).state;
    result.reward = { money: run.job.rewardMoney, item: run.job.rewardItem };
  }
  return { inventory: s, result };
}
