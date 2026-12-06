// Combat rules: your moves (Focus-limited, no free attack) and wild monsters' attacks. No DOM.

import { BALANCE } from '../data/balance.js';
import { MOVES } from '../data/moves.js';
import { SPECIES_BY_ID, FOE_BY_ID } from '../data/species.js';
import { forgottenLoss } from './fear.js';
import { moveTiles } from './targeting.js';
import { log, emit } from './log.js';
import { phantomEnemyAt, popPhantom } from './mind.js';
import { lead, who, statOf, hasSignature, hasPassive } from './team.js';
import { isFloor } from './grid.js';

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

// XP: all of it to the companion on the field, a share to each one resting on the bench.
function gainXp(run, enemy) {
  const G = BALANCE.growth;
  const full = enemy.horror ? G.xpPerForgotten : G.xpPerEnemy;
  run.team.forEach((m, i) => {
    if (!m.fainted) m.gained += i === run.active ? full : Math.floor(full * G.benchShare);
  });
}

// One of each species: a kind can join only if you do not have it and have not said yes to one
// already on this trip.
export const canStillJoin = (run, species) => run.recruitable.includes(species) && !run.recruits.includes(species);

// A wild monster you beat may ask to come with you (never the Forgotten). One asks at a time.
function mightJoin(run, enemy) {
  if (enemy.horror || run.offer || !canStillJoin(run, enemy.type)) return;
  const rng = run.rng.fork('recruit-' + run.rolls);
  run.rolls++;
  const bonus = hasPassive(run, 'kind_words') ? BALANCE.growth.passives.kind_words.recruitBonus : 0;
  if (rng.chance(BALANCE.recruit.recruitChanceDefeat + bonus)) run.offer = { species: enemy.type };
}

export function damageEnemy(run, enemy, amount) {
  if (isPhantom(run, enemy)) { popPhantom(run, enemy); return; }
  enemy.hp -= amount;
  log(run, 'log.hit', { enemyKey: 'species.' + enemy.type, n: amount });
  emit(run, 'hit');
  if (enemy.hp <= 0) {
    run.enemies = run.enemies.filter((e) => e !== enemy);
    run.kills++;
    if (!run.defeated.includes(enemy.type)) run.defeated.push(enemy.type);
    if (enemy.bounty) { run.targetTaken = true; log(run, 'log.bountyDone', { enemyKey: 'species.' + enemy.type }); }
    log(run, 'log.kill', { enemyKey: 'species.' + enemy.type });
    emit(run, 'kill');
    gainXp(run, enemy);
    mightJoin(run, enemy);
  }
}

// Signature upgrades, by what they add: move id -> the species whose signature it is.
const PIERCING = Object.freeze({ paper_dart: 'origale', droplet_shot: 'sobwing', pipe_spout: 'pipetoad', sludge_spit: 'siltwhelk' });   // a Line passes the first
const STUNNING = Object.freeze({ tumbledown: 'dolmoss', bristle: 'quillbur', clang: 'grateling' });
const SLEEPER_BONUS = Object.freeze({ smudge: 'smearling', wax_dab: 'waxwick', ink_flare: 'inkwisp' });                            // harder on sleepers
const PULLING = Object.freeze({ streamer_whip: 'fraycoil', tail_snap: 'tatterkite', pipe_blast: 'calliopede' });
const FULL_BENCH = Object.freeze({ lullaby_hum: 'patchmere', encore: 'stubbin', quiet_wings: 'bindmoth' });
const LONGER = Object.freeze({ seal_tight: 'valvesnail', plump_up: 'cottonmaw' });   // a status lasts twice as long

// Does the signature in `table` for this move belong to this companion?
const upgraded = (member, table, moveId) => !!table[moveId] && hasSignature(member, table[moveId]);

// The tiles a move of the companion on the field would cover right now (also used for the preview).
export function previewTiles(run, moveId) {
  const member = lead(run);
  let through = upgraded(member, PIERCING, moveId) ? 1 : 0;   // monsters it passes
  const stopsAt = new Set();
  return moveTiles(run.map, run.player, run.player.facing, MOVES[moveId].category, (x, y) => {
    if (!targetAt(run, x, y)) return false;
    if (through > 0 && !stopsAt.has(`${x},${y}`)) { through--; stopsAt.add(`${x},${y}`); return false; }
    return true;
  });
}

function useStatus(run, member, moveId) {
  const fx = BALANCE.statusMoves[moveId];
  // +1 because this turn's end also counts down
  const lasting = (stat, turns, amount = 0) => { member.buffs[stat] = { amount, turns: turns + 1 }; };
  const calm = (m, amount) => { m.sanity = Math.min(BALANCE.team.sanityMax, m.sanity + amount); };

  if (fx.guard || fx.power) {
    const stat = fx.guard ? 'guard' : 'power';
    const turns = upgraded(member, LONGER, moveId) ? fx.turns * BALANCE.signatures.longerMult : fx.turns;
    lasting(stat, turns, fx[stat]);              // refreshes rather than stacks
    log(run, 'log.buff.' + stat, { who: who(member), n: fx[stat], turns });
  } else if (fx.sanityBench !== undefined) {     // calms the whole team
    const bench = upgraded(member, FULL_BENCH, moveId) ? fx.sanitySelf : fx.sanityBench;
    run.team.forEach((m) => { if (!m.fainted) calm(m, m === member ? fx.sanitySelf : bench); });
    log(run, moveId === 'lullaby_hum' ? 'log.lullaby' : 'log.soothe', { who: who(member) });
  } else if (moveId === 'rinse') {
    calm(member, fx.sanitySelf);
    log(run, 'log.rinse', { who: who(member), n: fx.sanitySelf });
  } else if (moveId === 'spot_shine') {
    const turns = hasSignature(member, 'murkglim') ? BALANCE.signatures.spotShineTurns : fx.turns;
    lasting('shine', turns);
    log(run, 'log.shine', { who: who(member), turns });
  } else if (moveId === 'hush') {
    lasting('hush', fx.turns);
    log(run, 'log.hush', { who: who(member), turns: fx.turns });
  } else if (moveId === 'wind_up') {
    member.buffs.wound = { amount: fx.multiplier, turns: 9999 };   // waits for the next damaging move
    log(run, 'log.windUp', { who: who(member) });
  }
}

// What a hit leaves behind on a monster that is still standing.
function applyRiders(run, member, moveId, enemy) {
  const rider = BALANCE.moveRiders[moveId] || {};
  const stun = rider.stun || (upgraded(member, STUNNING, moveId) ? 1 : 0);
  if (stun) {
    enemy.sleep = Math.max(enemy.sleep, stun);
    log(run, 'log.stun', { enemyKey: 'species.' + enemy.type });
  }
  if (rider.weaken) {
    enemy.weak = { amount: rider.weaken, turns: rider.turns };
    log(run, 'log.weaken', { enemyKey: 'species.' + enemy.type, n: rider.weaken });
  }
  if (upgraded(member, PULLING, moveId)) pull(run, enemy);
}

// Drag a monster one tile along the line toward you, if the tile is free.
function pull(run, enemy) {
  const dx = Math.sign(run.player.x - enemy.x), dy = Math.sign(run.player.y - enemy.y);
  const x = enemy.x + dx, y = enemy.y + dy;
  if ((x === run.player.x && y === run.player.y) || !isFloor(run.map, x, y) || targetAt(run, x, y)) return;
  enemy.x = x; enemy.y = y;
  log(run, 'log.pull', { enemyKey: 'species.' + enemy.type });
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
    // Clatterkey's signature: winding up takes no time
    return { ok: true, turn: !(moveId === 'wind_up' && hasSignature(member, 'clatterkey')), tiles: [] };
  }

  emit(run, SOUND[move.category]);
  const tiles = previewTiles(run, moveId);
  const targets = tiles.map((t) => targetAt(run, t.x, t.y)).filter(Boolean);
  if (!targets.length) log(run, 'log.whiff', { moveKey: 'move.' + moveId });
  const power = statOf(member, 'power');
  const wound = member.buffs.wound ? member.buffs.wound.amount : 1;
  delete member.buffs.wound;                     // spent by this damaging move, hit or miss
  for (const enemy of targets) {
    if (isPhantom(run, enemy)) { popPhantom(run, enemy); continue; }   // the turn and Focus are lost
    let movePower = move.power + (member.powerBonus[moveId] || 0);
    // some signatures hit harder against the sleeping or stunned
    if (enemy.sleep > 0 && upgraded(member, SLEEPER_BONUS, moveId)) movePower += BALANCE.signatures.sleeperBonus;
    const dmg = hitDamage({ ...move, power: movePower }, power, FOE_BY_ID[enemy.type].guard) * wound;
    const hits = move.category === 'multi' ? rollHits(run) : 1;
    if (move.category === 'multi') log(run, 'log.hits', { n: hits });
    for (let i = 0; i < hits && enemy.hp > 0; i++) damageEnemy(run, enemy, dmg);
    if (enemy.hp > 0) applyRiders(run, member, moveId, enemy);
  }
  return { ok: true, turn: true, tiles };
}
// A wild monster uses one of its moves on the companion on the field.
export function enemyAttack(run, enemy, moveId) {
  const move = MOVES[moveId];
  const member = lead(run);
  enemy.focus[moveId]--;
  const power = SPECIES_BY_ID[enemy.type].power - (enemy.weak ? enemy.weak.amount : 0);
  const each = wildDamage(hitDamage(move, power, statOf(member, 'guard')), run.cfg);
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
