// Combat rules: your moves (Focus-limited, no free attack) and wild monsters' attacks. No DOM.

import { BALANCE } from '../data/balance.js';
import { MOVES } from '../data/moves.js';
import { SPECIES_BY_ID, FOE_BY_ID } from '../data/species.js';
import { forgottenLoss } from './fear.js';
import { moveTiles } from './targeting.js';
import { log, emit } from './log.js';
import { phantomEnemyAt, popPhantom } from './mind.js';
import { lead, who, statOf } from './team.js';

const R = BALANCE.moveRules;
const SOUND = { single: 'strike', multi: 'strike', surround: 'wave', line: 'dart', room: 'room' };

export function enemyAt(run, x, y) {
  return run.enemies.find((e) => e.x === x && e.y === y) || null;
}

// Damage of one hit. Multi-hit adds only a third of (Power - Guard) to each hit.
export function hitDamage(move, power, guard) {
  if (move.category === 'multi') return Math.max(1, move.power + Math.floor((power - guard) / 3));
  return Math.max(1, move.power + power - guard);
}

export const wildDamage = (full, cfg) => Math.max(1, Math.floor(full * cfg.wild.damageMult));

// Dice come from the run's seed and a counter, so they survive saving and never depend on timing.
function rollHits(run) {
  const rng = run.rng.fork('roll-' + run.rolls);
  run.rolls++;
  return rng.int(R.multiHits.min, R.multiHits.max);
}

// Whatever appears to stand there, real or not. They cannot be told apart.
export function targetAt(run, x, y) {
  return enemyAt(run, x, y) || phantomEnemyAt(run, x, y);
}

export const isPhantom = (run, target) => run.phantoms.enemies.includes(target);

// A wild monster you beat may ask to come with you (never the Forgotten, and only while there is
// room). One asks at a time.
function mightJoin(run, enemy) {
  if (enemy.horror || run.offer || run.openSpots - run.recruits.length <= 0) return;
  const rng = run.rng.fork('recruit-' + run.rolls);
  run.rolls++;
  if (rng.chance(BALANCE.recruit.recruitChanceDefeat)) run.offer = { species: enemy.type };
}

export function damageEnemy(run, enemy, amount) {
  if (isPhantom(run, enemy)) { popPhantom(run, enemy); return; }
  enemy.hp -= amount;
  log(run, 'log.hit', { enemyKey: 'species.' + enemy.type, n: amount });
  emit(run, 'hit');
  if (enemy.hp <= 0) {
    run.enemies = run.enemies.filter((e) => e !== enemy);
    run.kills++;
    log(run, 'log.kill', { enemyKey: 'species.' + enemy.type });
    emit(run, 'kill');
    mightJoin(run, enemy);
  }
}

// The tiles a move of the companion on the field would cover right now (also used for the preview).
export function previewTiles(run, moveId) {
  return moveTiles(run.map, run.player, run.player.facing, MOVES[moveId].category, (x, y) => !!targetAt(run, x, y));
}

function useStatus(run, member, moveId) {
  const fx = BALANCE.statusMoves[moveId];
  if (fx.guard || fx.power) {
    const stat = fx.guard ? 'guard' : 'power';
    // refreshes rather than stacks; +1 because this turn's end also counts down
    member.buffs[stat] = { amount: fx[stat], turns: fx.turns + 1 };
    log(run, 'log.buff.' + stat, { who: who(member), n: fx[stat], turns: fx.turns });
  } else {
    const max = BALANCE.team.sanityMax;
    run.team.forEach((m) => {
      if (!m.fainted) m.sanity = Math.min(max, m.sanity + (m === member ? fx.sanitySelf : fx.sanityBench));
    });
    log(run, 'log.lullaby', { who: who(member) });
  }
}

// Move number `index` (0-3) of the companion on the field. Each use costs 1 Focus;
// with 0 Focus nothing happens and no turn is spent.
export function useMove(run, index) {
  const member = lead(run);
  const moveId = member.moves[index];
  if (!moveId) return { ok: false, reason: 'no_move', turn: false };
  const move = MOVES[moveId];
  if (member.focus[moveId] <= 0) {
    log(run, 'log.noFocus', { moveKey: 'move.' + moveId });
    emit(run, 'error');
    return { ok: false, reason: 'no_focus', turn: false };
  }
  member.focus[moveId]--;
  log(run, 'log.use', { who: who(member), moveKey: 'move.' + moveId });

  if (move.category === 'status') {
    emit(run, 'buff');
    useStatus(run, member, moveId);
    return { ok: true, turn: true, tiles: [] };
  }

  emit(run, SOUND[move.category]);
  const tiles = previewTiles(run, moveId);
  const targets = tiles.map((t) => targetAt(run, t.x, t.y)).filter(Boolean);
  if (!targets.length) log(run, 'log.whiff', { moveKey: 'move.' + moveId });
  const power = statOf(member, 'power');
  for (const enemy of targets) {
    if (isPhantom(run, enemy)) { popPhantom(run, enemy); continue; }   // the turn and Focus are lost
    const dmg = hitDamage(move, power, FOE_BY_ID[enemy.type].guard);
    const hits = move.category === 'multi' ? rollHits(run) : 1;
    if (move.category === 'multi') log(run, 'log.hits', { n: hits });
    for (let i = 0; i < hits && enemy.hp > 0; i++) damageEnemy(run, enemy, dmg);
  }
  return { ok: true, turn: true, tiles };
}

// A wild monster uses one of its moves on the companion on the field.
export function enemyAttack(run, enemy, moveId) {
  const move = MOVES[moveId];
  const member = lead(run);
  enemy.focus[moveId]--;
  const each = wildDamage(hitDamage(move, SPECIES_BY_ID[enemy.type].power, statOf(member, 'guard')), run.cfg);
  const total = each * (move.category === 'multi' ? rollHits(run) : 1);
  member.hp -= total;
  run.lastDamage = { src: 'enemy', type: enemy.type };
  log(run, 'log.enemyHit', { enemyKey: 'species.' + enemy.type, moveKey: 'move.' + moveId, n: total });
  emit(run, 'damage');
}

// One of the Forgotten touches the companion on the field: a little HP, and something worse.
export function forgottenAttack(run, enemy) {
  const f = FOE_BY_ID[enemy.type];
  const member = lead(run);
  member.hp -= f.damage;
  run.lastDamage = { src: 'enemy', type: enemy.type };
  forgottenLoss(run, f.hitLoss);
  log(run, 'log.forgottenHit', { enemyKey: 'species.' + enemy.type, n: f.damage });
  emit(run, 'damage');
}
