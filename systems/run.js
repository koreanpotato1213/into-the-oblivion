// The run: turn engine for one trip into the dungeon. No DOM.
// Every player action that spends a turn is followed by the enemy phase, then the death check.
//   act(run, { type: 'move', dir } | 'face', dir | 'skill', index | 'wait' | 'swap', to | 'use' | 'drop' | 'throw')
//   While run.offer is set (a beaten monster asks to join), only { type: 'recruit', accept } works.
// run.outcome becomes 'defeat' | 'cleared' | 'escaped' when the run ends.
// Sanity drains and hallucinations are in mind.js; fear events and traps are in fear.js.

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
import * as fear from './fear.js';
import { rewardFor } from './jobs.js';
import { canStillJoin } from './combat.js';
import { DEFAULT_DUNGEON, dungeonConfig } from '../data/dungeons.js';
import { createTeam, lead, swapTo, benchRecovery, replaceFainted, tickBuffs } from './team.js';

// The RNG for run number `runIndex` of a saved game: game seed + run number, and nothing else.
// Every entry therefore gets a new layout.
export function runRng(baseRng, runIndex) {
  return baseRng.fork('dungeon-' + runIndex);
}

// party: the team to take down, first one on the field (see team.js partyFromRoster).
// A job only counts in its own dungeon.
// recruitable: the species that may still ask to join (the ones you do not have).
export function createRun({ rng, inventory, party, job = null, recruitable = [], passives = [], dungeon = DEFAULT_DUNGEON, cfg = dungeonConfig(dungeon) }) {
  const run = {
    dungeon, cfg, rng, inventory, job: job && job.dungeon === dungeon ? job : null,
    team: createTeam(party), active: 0,
    recruitable: recruitable.slice(),   // species that can still join you
    passives: passives.slice(),            // team passives in effect
    stairsCharted: false, sleeperUsed: false,   // per floor (Cartographer, Light Sleeper)
    offer: null,          // { species } while a beaten monster asks to join
    recruits: [],         // accepted this run; they join if the run does not fail
    floor: 0, turn: 0, kills: 0,
    rolls: 0,             // dice used so far (Multi-hit counts, hallucinations)
    wards: { firefly: 0, stopples: 0, pinFloor: 0 },   // protection from items
    phantoms: mind.createPhantoms(), warp: null,
    targetTaken: false, outcome: null, cause: null, lastDamage: null,
    log: [],
    events: [],           // feedback events for the UI (see log.js emit)
    player: { x: 0, y: 0, facing: 'down', held: 0 },   // held: turns caught in a snare
    dark: [], traps: [], whisperAt: 0,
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
  run.player.held = 0;
  fear.setupFloor(run, r.fork('fear'));
  run.stairsCharted = false;
  run.sleeperUsed = false;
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
  // in a dark room (without a Firefly Jar) you only see your close surroundings
  const blind = fear.isBlinded(run);
  const shine = lead(run).buffs.shine;                            // Spot Shine sees farther in the dark
  const radius = blind ? (shine ? BALANCE.statusMoves.spot_shine.darkSight : run.cfg.events.dark_rooms.sight) : 2;
  for (let y = p.y - radius; y <= p.y + radius; y++) for (let x = p.x - radius; x <= p.x + radius; x++) mark(x, y);
  if (blind) { chart(run); return; }
  const ri = roomIndexAt(map, p.x, p.y);
  if (ri >= 0) {
    const r = map.rooms[ri];
    for (let y = r.y - 1; y <= r.y + r.h; y++) for (let x = r.x - 1; x <= r.x + r.w; x++) mark(x, y);
  }
  chart(run);
}

// Cartographer: once you have seen the stairs while the minimap was clear, it never forgets them.
function chart(run) {
  if (!run.warp && run.passives.includes('cartographer') && run.seen[run.map.stairs.y * run.map.w + run.map.stairs.x]) run.stairsCharted = true;
}

const onStairs = (run, x, y) => x === run.map.stairs.x && y === run.map.stairs.y;

// Step onto a free tile: look around, pick things up, and set off whatever is there.
function enterTile(run, x, y) {
  run.player.x = x; run.player.y = y;
  reveal(run);

  if (run.target && run.target.x === x && run.target.y === y) {
    run.target = null;
    run.targetTaken = true;
    log(run, 'log.targetTaken');
    emit(run, 'target');
  }

  const floorItem = run.items.find((i) => i.x === x && i.y === y);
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

  if (!floorItem) mind.touchPhantomItem(run, x, y);
  return fear.springTrap(run, x, y);
}

const canStep = (run, x, y) => isFloor(run.map, x, y) && !combat.targetAt(run, x, y);

function move(run, dir) {
  const p = run.player;
  p.facing = dir;
  const [dx, dy] = DIRS[dir];
  // just turns to face (a fake monster blocks exactly like a real one)
  if (!canStep(run, p.x + dx, p.y + dy)) return { ok: true, turn: false };
  if (p.held > 0) { log(run, 'log.held'); emit(run, 'error'); return { ok: true, turn: true }; }
  emit(run, 'move');
  if (enterTile(run, p.x + dx, p.y + dy) === 'slick_tile') {
    // slide on in the same direction until something is in the way (or the stairs)
    for (let i = 0; i < BALANCE.traps.slick_tile.slide && !onStairs(run, p.x, p.y) && canStep(run, p.x + dx, p.y + dy); i++) enterTile(run, p.x + dx, p.y + dy);
  }

  if (onStairs(run, p.x, p.y)) {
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
  reveal(run);            // sight may have changed (a Firefly Jar lit or burnt out)
  fear.fearTurn(run);
  mind.sanityTurn(run);
  checkDeath(run);
  if (run.outcome) return;
  benchRecovery(run);
  tickBuffs(run);
  if (run.player.held > 0) run.player.held--;
  if (run.wards.firefly > 0) run.wards.firefly--;
  if (run.wards.stopples > 0) run.wards.stopples--;
  mind.updateHallucinations(run);
  mind.noticeSanity(run);
}

function answerOffer(run, accept) {
  if (!run.offer) return { ok: false, turn: false, reason: 'no_offer' };
  const key = 'species.' + run.offer.species;
  if (accept) run.recruits.push(run.offer.species);
  log(run, accept ? 'log.recruitYes' : 'log.recruitNo', { enemyKey: key });
  emit(run, accept ? 'target' : 'drop');
  run.offer = null;
  return { ok: true, turn: false };
}

export function act(run, a) {
  if (run.outcome) return { ok: false, turn: false, reason: 'run_over' };
  if (a.type === 'recruit') return answerOffer(run, a.accept);
  if (run.offer) return { ok: false, turn: false, reason: 'offer_pending' };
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
//  defeat  -> loseAllOnDefeat (Satchel and wallet gone; Storage and bank kept); recruits are lost
//  cleared -> Satchel kept; with a job: either the requester joins (rescue, 15%, if you lack its kind)
//             or the normal reward (money to the wallet, the valuable to Storage)
//  escaped -> Satchel kept, no reward
// `joinRng` decides a rescued requester; without it nobody joins that way.
export function applyOutcome(run, joinRng = null) {
  let s = run.inventory;
  const result = { outcome: run.outcome, floor: run.floor, turns: run.turn, kills: run.kills, cause: run.cause, reward: null, lost: null, requesterJoins: false, recruits: [] };
  if (run.outcome === 'defeat') {
    const r = inv.loseAllOnDefeat(s);
    s = r.state;
    result.lost = r.lost;
  } else {
    result.recruits = run.recruits.slice();
    if (run.outcome === 'cleared' && run.job) {
      const room = canStillJoin(run, run.job.requester);
      if (run.job.type === 'rescue' && room && joinRng && joinRng.chance(BALANCE.recruit.recruitChanceRescue)) {
        result.requesterJoins = true;
      } else {
        const reward = rewardFor(run.job);
        s = { ...s, wallet: s.wallet + reward.money };
        s = inv.addToStorage(s, reward.item).state;
        result.reward = reward;
      }
    }
  }
  return { inventory: s, result };
}
