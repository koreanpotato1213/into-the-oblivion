// Item effects inside the dungeon: use, drop, throw. No DOM.
// Every function returns { ok, turn, ... }. `turn: true` means the action cost the player's turn.
// The Satchel itself is only ever changed through systems/inventory.js.

import { ITEM_BY_ID } from '../data/items.js';
import { MOVES } from '../data/moves.js';
import { DIRS, isFloor, roomIndexAt } from './grid.js';
import { targetAt, damageEnemy } from './combat.js';
import { log, emit } from './log.js';
import { lead, who } from './team.js';
import { updateHallucinations } from './mind.js';
import { BALANCE } from '../data/balance.js';
import * as inv from './inventory.js';

const itemKey = (id) => 'item.' + id;
const fail = (reason) => ({ ok: false, turn: false, reason });
const floorItemAt = (run, x, y) => run.items.find((i) => i.x === x && i.y === y);

function consume(run, slot) {
  run.inventory = inv.remove(run.inventory, slot).state;
}

// Use the item in Satchel slot `slot`. opts.move: which move a Keen Drop restores (asked for via { needs: 'move' }).
export function useItem(run, slot, opts = {}) {
  const id = run.inventory.satchel[slot];
  if (!id) return fail('empty_slot');
  const fx = ITEM_BY_ID[id].effect;
  const p = run.player;     // position and facing
  const m = lead(run);      // healing and Focus go to the companion on the field
  if (!fx) { log(run, 'log.cantUse', { itemKey: itemKey(id) }); emit(run, 'error'); return fail('cant_use'); }

  switch (fx.type) {
    case 'heal': {
      const before = m.hp;
      m.hp = Math.min(m.maxHp, m.hp + fx.amount);
      consume(run, slot);
      log(run, 'log.heal', { itemKey: itemKey(id), n: m.hp - before });
      emit(run, 'heal');
      return { ok: true, turn: true };
    }
    case 'restoreFocus': {
      if (fx.target === 'all') {
        m.moves.forEach((id) => { m.focus[id] = MOVES[id].maxFocus; });
        consume(run, slot);
        log(run, 'log.focusAll', { itemKey: itemKey(id) });
        emit(run, 'focus');
        return { ok: true, turn: true };
      }
      if (!m.moves.includes(opts.move)) return { ok: false, turn: false, needs: 'move' };
      const before = m.focus[opts.move];
      m.focus[opts.move] = Math.min(MOVES[opts.move].maxFocus, before + fx.amount);
      consume(run, slot);
      log(run, 'log.focus', { itemKey: itemKey(id), moveKey: 'move.' + opts.move, n: m.focus[opts.move] - before });
      emit(run, 'focus');
      return { ok: true, turn: true };
    }
    case 'restoreSanity': {
      const before = m.sanity;
      m.sanity = Math.min(BALANCE.team.sanityMax, m.sanity + fx.amount);
      consume(run, slot);
      log(run, 'log.sanity', { itemKey: itemKey(id), who: who(m), n: m.sanity - before });
      emit(run, 'heal');
      updateHallucinations(run);
      return { ok: true, turn: true };
    }
    case 'ward': {
      // protection against fear events; the dungeons that have them come with the themed dungeons
      if (fx.ward === 'pin') run.wards.pinFloor = run.floor;
      else run.wards[fx.ward] = fx.turns;
      consume(run, slot);
      log(run, 'log.ward.' + fx.ward, { itemKey: itemKey(id), n: fx.turns });
      emit(run, 'buff');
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
      const target = targetAt(run, p.x + dx * fx.range, p.y + dy * fx.range);
      emit(run, 'blast');
      if (target) { log(run, 'log.blast', { itemKey: itemKey(id) }); damageEnemy(run, target, fx.damage); } else log(run, 'log.blastMiss', { itemKey: itemKey(id) });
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
  const id = run.inventory.satchel[slot];
  if (!id) return fail('empty_slot');
  const p = run.player;
  if (floorItemAt(run, p.x, p.y)) { log(run, 'log.dropNoRoom'); emit(run, 'error'); return fail('no_room'); }
  consume(run, slot);
  run.items.push({ x: p.x, y: p.y, id });
  log(run, 'log.drop', { itemKey: itemKey(id) });
  emit(run, 'drop');
  return { ok: true, turn: true };
}

// Throw along the facing direction. A Sling Pebble damages the first enemy it meets and breaks;
// anything else (or a miss) lands on the floor where it stops.
export function throwItem(run, slot) {
  const id = run.inventory.satchel[slot];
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
    hit = targetAt(run, x, y);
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
