// Sanity and what its loss does. No DOM.
//  - The companion on the field slowly loses Sanity; Nerve makes every loss smaller.
//  - Below each threshold (balance.js) another hallucination is added. They follow the companion on
//    the field, so passing the light to a calmer one ends them.
//  - At 0 Sanity the companion loses HP every turn.
// Hallucinations are kept apart from real things (run.phantoms, run.warp): they never remove real
// loot or real monsters. All their dice come from the run's seed.

import { BALANCE } from '../data/balance.js';
import { ITEM_BY_ID } from '../data/items.js';
import { createWild } from './dungeon-gen.js';
import { bfs, DIR_LIST, isFloor, roomIndexAt } from './grid.js';
import { log, emit } from './log.js';
import { lead, who, passiveValue } from './team.js';

const S = BALANCE.sanity;
export const STAGES = Object.freeze(['items', 'enemies', 'minimap', 'fog']);

// Which hallucinations a Sanity value brings.
export const affects = (sanity, stage) => sanity <= S.thresholds[stage];
// 0 = clear ... 4 = every hallucination, 5 = nothing left (HP drains).
// shift: a trained mind (skill tree) reaches each threshold that much later.
export const stageLevel = (sanity, shift = 0) => (sanity <= 0 ? STAGES.length + 1 : STAGES.filter((s) => affects(sanity + shift, s)).length);
export const troubles = (member, stage) => affects(member.sanity + member.thresholdShift, stage);

// Lose Sanity, made smaller by Nerve. Fractions are carried over so nothing is lost to rounding.
// Used by the slow drain, a teammate fainting and (in the themed dungeons) fear events.
export function loseSanity(member, amount) {
  member.dread += amount * (100 - member.nerve);
  const points = Math.floor(member.dread / 100);
  member.dread -= points * 100;
  member.sanity = Math.max(0, member.sanity - points);
  return points;
}

export function teammateFainted(run) {
  const amount = S.faintLoss * passiveValue(run, 'shared_courage', 'faintLossMult', 1);
  run.team.forEach((m) => { if (!m.fainted) loseSanity(m, amount); });
}

export const createPhantoms = () => ({ enemies: [], items: [], nextId: 1 });

export const phantomEnemyAt = (run, x, y) => run.phantoms.enemies.find((e) => e.x === x && e.y === y) || null;
export const phantomItemAt = (run, x, y) => run.phantoms.items.find((i) => i.x === x && i.y === y) || null;

// A fake monster that is struck simply is not there.
export function popPhantom(run, phantom) {
  run.phantoms.enemies = run.phantoms.enemies.filter((e) => e !== phantom);
  log(run, 'log.phantomPop');
  emit(run, 'pop');
}

// Stepping onto a fake item: it vanishes, or turns out to be a trap.
export function touchPhantomItem(run, x, y) {
  const item = phantomItemAt(run, x, y);
  if (!item) return false;
  run.phantoms.items = run.phantoms.items.filter((i) => i !== item);
  if (item.trap) {
    lead(run).hp -= S.phantomItems.trapDamage;
    run.lastDamage = { src: 'trap' };
    log(run, 'log.phantomTrap', { itemKey: 'item.' + item.id, n: S.phantomItems.trapDamage });
    emit(run, 'damage');
  } else {
    log(run, 'log.phantomVanish', { itemKey: 'item.' + item.id });
    emit(run, 'pop');
  }
  return true;
}

function dice(run) {
  const rng = run.rng.fork('mind-' + run.rolls);
  run.rolls++;
  return rng;
}

// A floor tile the companion can see, with nothing on it, at least `minDistance` steps away.
function emptyTile(run, rng, minDistance) {
  const { map, player: p } = run;
  const free = [];
  for (let y = 0; y < map.h; y++) {
    for (let x = 0; x < map.w; x++) {
      if (!run.visible[y * map.w + x] || !isFloor(map, x, y)) continue;
      if (Math.abs(x - p.x) + Math.abs(y - p.y) < minDistance) continue;
      if ((map.stairs.x === x && map.stairs.y === y) || (run.target && run.target.x === x && run.target.y === y)) continue;
      if (run.enemies.some((e) => e.x === x && e.y === y) || run.items.some((i) => i.x === x && i.y === y)) continue;
      if (phantomEnemyAt(run, x, y) || phantomItemAt(run, x, y)) continue;
      free.push({ x, y });
    }
  }
  return free.length ? rng.pick(free) : null;
}

function pickWeighted(rng, weights) {
  const entries = Object.entries(weights).filter(([, w]) => w > 0);
  let r = rng.next() * entries.reduce((sum, [, w]) => sum + w, 0);
  for (const [id, w] of entries) { r -= w; if (r < 0) return id; }
  return entries[entries.length - 1][0];
}

// Fake monsters drift toward you but can never hurt you.
function movePhantoms(run) {
  const { map, player: p } = run;
  if (!run.phantoms.enemies.length) return;
  const dist = bfs(map, { x: p.x, y: p.y });
  for (const e of run.phantoms.enemies) {
    const d = dist[e.y * map.w + e.x];
    if (d <= 1) continue;
    for (const [dx, dy] of DIR_LIST) {
      const nx = e.x + dx, ny = e.y + dy;
      if (!isFloor(map, nx, ny) || dist[ny * map.w + nx] !== d - 1) continue;
      if ((nx === p.x && ny === p.y) || phantomEnemyAt(run, nx, ny) || run.enemies.some((o) => o.x === nx && o.y === ny)) continue;
      e.x = nx; e.y = ny;
      break;
    }
  }
}

// One phantom conjured by a fear trap, near you.
export function spawnFearPhantom(run) {
  const rng = dice(run);
  const tile = emptyTile(run, rng, 2);
  if (!tile) return;
  const weights = run.cfg.enemyWeights[run.floor] || run.cfg.enemyWeights[1];
  const phantom = createWild('p' + run.phantoms.nextId++, pickWeighted(rng, weights), tile.x, tile.y, run.cfg);
  run.phantoms.enemies.push({ ...phantom, fear: true });
}

// The minimap lies: some rows slide sideways and the stairs may be shown in the wrong room.
function createWarp(run, rng) {
  const { map, player: p } = run;
  const others = map.rooms.map((r, i) => i).filter((i) => i !== map.stairsRoom && i !== roomIndexAt(map, p.x, p.y));
  let fakeStairs = null;
  if (others.length) {
    const room = map.rooms[rng.pick(others)];
    fakeStairs = { x: room.x + (room.w >> 1), y: room.y + (room.h >> 1) };
  }
  const shift = [];
  let slide = 0;
  for (let y = 0; y < map.h; y++) {
    if (y % 3 === 0) slide = rng.int(-S.warp.rowShift, S.warp.rowShift);
    shift.push(slide);
  }
  return { fakeStairs, shift };
}

// Bring hallucinations in line with the Sanity of whoever is on the field. Safe to call any time.
export function updateHallucinations(run) {
  const member = lead(run);
  const ph = run.phantoms;

  // real things walking onto an illusion break it
  ph.enemies = ph.enemies.filter((f) => !(f.x === run.player.x && f.y === run.player.y) && !run.enemies.some((e) => e.x === f.x && e.y === f.y));

  if (!troubles(member, 'items')) ph.items = [];
  else if (run.turn % S.phantomItems.every === 0 && ph.items.length < S.phantomItems.max) {
    const rng = dice(run);
    const tile = emptyTile(run, rng, 2);
    if (tile) {
      const id = pickWeighted(rng, run.cfg.lootWeights);
      if (ITEM_BY_ID[id]) ph.items.push({ x: tile.x, y: tile.y, id, trap: rng.chance(S.phantomItems.trapChance) });
    }
  }

  const haunted = troubles(member, 'enemies');
  if (!haunted) ph.enemies = ph.enemies.filter((f) => f.fear);   // a fear trap's phantom stays
  movePhantoms(run);
  if (haunted) {
    if (run.turn % S.phantomEnemies.every === 0 && ph.enemies.length < S.phantomEnemies.max) {
      const rng = dice(run);
      const tile = emptyTile(run, rng, S.phantomEnemies.minDistance);
      if (tile) {
        const weights = run.cfg.enemyWeights[run.floor] || run.cfg.enemyWeights[1];
        ph.enemies.push(createWild('p' + ph.nextId++, pickWeighted(rng, weights), tile.x, tile.y, run.cfg));
      }
    }
  }

  if (!troubles(member, 'minimap')) run.warp = null;
  else if (!run.warp || (run.warp.clear && run.turn >= (run.warp.until ?? 0))) run.warp = { ...createWarp(run, dice(run)), clear: false, until: run.turn + lieTurns(member) };
  else if (run.turn >= (run.warp.until ?? 0)) Object.assign(run.warp, { clear: true, until: run.turn + S.warp.clearTurns });   // the truth, for a moment
}

// How long the minimap lies before it shows the truth again: longer the lower Sanity is.
export function lieTurns(member) {
  const { min, max } = S.warp.lieTurns;
  const depth = 1 - Math.max(0, Math.min(1, member.sanity / S.thresholds.minimap));
  return Math.round(min + (max - min) * depth);
}

// End of every turn: drain, the toll at 0, and a warning when the companion on the field slips further.
export function sanityTurn(run) {
  const member = lead(run);
  if (run.turn % passiveValue(run, 'steady_lantern', 'drainEvery', S.drainEvery) === 0) loseSanity(member, S.drainAmount);
  if (member.sanity <= 0 && member.hp > 0) {
    const toll = Math.max(1, Math.round(S.zeroHpLoss * member.zeroLossMult));
    member.hp -= toll;
    run.lastDamage = { src: 'sanity' };
    log(run, 'log.sanityZero', { who: who(member), n: toll });
    emit(run, 'damage');
  }
}

// Call after the turn is over (and whoever is on the field is settled).
export function noticeSanity(run) {
  const member = lead(run);
  const level = stageLevel(member.sanity, member.thresholdShift);
  if (level > member.warned) {
    log(run, 'log.sanityStage.' + level, { who: who(member) });
    emit(run, 'dread');
  }
  member.warned = level;
}