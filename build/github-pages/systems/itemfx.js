// Item effects inside the dungeon: use, drop, throw. No DOM.
// Every function returns { ok, turn, ... }. `turn: true` means the action cost the player's turn.
// The Toolbox itself is only ever changed through systems/inventory.js.

import { ITEM_BY_ID } from '../data/items.js';
import { MOVES, MOVE_IDS } from '../data/moves.js';
import { DIRS, isFloor, roomIndexAt } from './grid.js';
import { enemyAt, damageEnemy } from './combat.js';
import { log, emit } from './log.js';
import * as inv from './inventory.js';

const itemKey = (id) => 'item.' + id;
const fail = (reason) => ({ ok: false, turn: false, reason });
const floorItemAt = (run, x, y) => run.items.find((i) => i.x === x && i.y === y);

function consume(run, slot) {
  run.inventory = inv.remove(run.inventory, slot).state;
}

// Use the item in Toolbox slot `slot`. opts.move: which move an Ether restores (asked for via { needs: 'move' }).
export function useItem(run, slot, opts = {}) {
  const id = run.inventory.toolbox[slot];
  if (!id) return fail('empty_slot');
  const fx = ITEM_BY_ID[id].effect;
  const p = run.player;
  if (!fx) { log(run, 'log.cantUse', { itemKey: itemKey(id) }); emit(run, 'error'); return fail('cant_use'); }

  switch (fx.type) {
    case 'restoreHunger': {
      const before = p.hunger;
      p.hunger = Math.min(p.maxHunger, p.hunger + fx.amount);
      consume(run, slot);
      log(run, 'log.eat', { itemKey: itemKey(id), n: p.hunger - before });
      emit(run, 'eat');
      return { ok: true, turn: true };
    }
    case 'heal': {
      const before = p.hp;
      p.hp = Math.min(p.maxHp, p.hp + fx.amount);
      consume(run, slot);
      log(run, 'log.heal', { itemKey: itemKey(id), n: p.hp - before });
      emit(run, 'heal');
      return { ok: true, turn: true };
    }
    case 'restorePP': {
      if (fx.target === 'all') {
        MOVE_IDS.forEach((m) => { p.pp[m] = MOVES[m].maxPP; });
        consume(run, slot);
        log(run, 'log.ppAll', { itemKey: itemKey(id) });
        emit(run, 'pp');
        return { ok: true, turn: true };
      }
      if (!MOVE_IDS.includes(opts.move)) return { ok: false, turn: false, needs: 'move' };
      const before = p.pp[opts.move];
      p.pp[opts.move] = Math.min(MOVES[opts.move].maxPP, before + fx.amount);
      consume(run, slot);
      log(run, 'log.pp', { itemKey: itemKey(id), moveKey: 'move.' + opts.move, n: p.pp[opts.move] - before });
      emit(run, 'pp');
      return { ok: true, turn: true };
    }
    case 'autoRevive':
      log(run, 'log.reviveHint', { itemKey: itemKey(id) });
      emit(run, 'error');
      return fail('auto');
    case 'leaveDungeon':
      consume(run, slot);
      run.outcome = 'escaped';
      log(run, 'log.escape');
      emit(run, 'escape');
      return { ok: true, turn: true };
    case 'damageFront': {
      consume(run, slot);
      const [dx, dy] = DIRS[p.facing];
      const target = enemyAt(run, p.x + dx * fx.range, p.y + dy * fx.range);
      emit(run, 'blast');
      if (target) { log(run, 'log.blast'); damageEnemy(run, target, fx.damage); } else log(run, 'log.blastMiss');
      return { ok: true, turn: true };
    }
    case 'sleepRoom': {
      consume(run, slot);
      const room = roomIndexAt(run.map, p.x, p.y);
      const sleepers = room < 0 ? [] : run.enemies.filter((e) => roomIndexAt(run.map, e.x, e.y) === room);
      sleepers.forEach((e) => { e.sleep = fx.turns; });
      emit(run, 'sleep');
      if (sleepers.length) log(run, 'log.sleep', { n: sleepers.length }); else log(run, 'log.sleepNone');
      return { ok: true, turn: true };
    }
    case 'throw':
      return throwItem(run, slot);
    default:
      return fail('cant_use');
  }
}

// Put the item on the floor under the player (one item per tile).
export function dropItem(run, slot) {
  const id = run.inventory.toolbox[slot];
  if (!id) return fail('empty_slot');
  const p = run.player;
  if (floorItemAt(run, p.x, p.y)) { log(run, 'log.dropNoRoom'); emit(run, 'error'); return fail('no_room'); }
  consume(run, slot);
  run.items.push({ x: p.x, y: p.y, id });
  log(run, 'log.drop', { itemKey: itemKey(id) });
  emit(run, 'drop');
  return { ok: true, turn: true };
}

// Throw along the facing direction. A Throw Stone damages the first enemy it meets and breaks;
// anything else (or a miss) lands on the floor where it stops.
export function throwItem(run, slot) {
  const id = run.inventory.toolbox[slot];
  if (!id) return fail('empty_slot');
  const fx = ITEM_BY_ID[id].effect;
  const stone = !!fx && fx.type === 'throw';
  const range = stone ? fx.range : run.cfg.throwRange;
  const p = run.player;
  const [dx, dy] = DIRS[p.facing];

  const path = [{ x: p.x, y: p.y }];
  let hit = null;
  for (let i = 1; i <= range; i++) {
    const x = p.x + dx * i, y = p.y + dy * i;
    if (!isFloor(run.map, x, y)) break;
    path.push({ x, y });
    hit = enemyAt(run, x, y);
    if (hit) break;
  }

  if (stone && hit) {
    consume(run, slot);
    log(run, 'log.throw', { itemKey: itemKey(id) });
    emit(run, 'throw');
    damageEnemy(run, hit, fx.damage);
    return { ok: true, turn: true };
  }
  const landing = [...path].reverse().find((t) => !floorItemAt(run, t.x, t.y));
  if (!landing) { log(run, 'log.dropNoRoom'); emit(run, 'error'); return fail('no_room'); }
  consume(run, slot);
  run.items.push({ x: landing.x, y: landing.y, id });
  log(run, 'log.throw', { itemKey: itemKey(id) });
  emit(run, 'throw');
  log(run, 'log.throwLand', { itemKey: itemKey(id) });
  return { ok: true, turn: true };
}
