// Combat rules: the player's moves (Focus-limited, no free attack) and enemy attacks. No DOM.
// "Adjacent" means the 4 orthogonal tiles.

import { MOVES } from '../data/moves.js';
import { ENEMY_BY_ID } from '../data/enemies.js';
import { DIRS, DIR_LIST } from './grid.js';
import { log, emit } from './log.js';
import { lead } from './team.js';

export function enemyAt(run, x, y) {
  return run.enemies.find((e) => e.x === x && e.y === y) || null;
}

export function damageEnemy(run, enemy, amount) {
  enemy.hp -= amount;
  log(run, 'log.hit', { enemyKey: 'enemy.' + enemy.type, n: amount });
  emit(run, 'hit');
  if (enemy.hp <= 0) {
    run.enemies = run.enemies.filter((e) => e !== enemy);
    run.kills++;
    log(run, 'log.kill', { enemyKey: 'enemy.' + enemy.type });
    emit(run, 'kill');
  }
}

export function enemyAttack(run, enemy) {
  const dmg = ENEMY_BY_ID[enemy.type].damage;
  lead(run).hp -= dmg;
  run.lastDamage = { src: 'enemy', type: enemy.type };
  log(run, 'log.enemyHit', { enemyKey: 'enemy.' + enemy.type, n: dmg });
  emit(run, 'damage');
}

// Strike: front tile. Wave: every adjacent tile. Costs 1 Focus; with 0 Focus nothing happens and no turn is spent.
export function useMove(run, moveId) {
  const move = MOVES[moveId];
  const p = run.player;
  const member = lead(run);
  if (member.focus[moveId] <= 0) {
    log(run, 'log.noFocus', { moveKey: 'move.' + moveId });
    emit(run, 'error');
    return { ok: false, reason: 'no_focus', turn: false };
  }
  member.focus[moveId]--;
  emit(run, moveId);
  const spots = move.shape === 'front'
    ? [DIRS[p.facing]]
    : DIR_LIST;
  const targets = spots.map(([dx, dy]) => enemyAt(run, p.x + dx, p.y + dy)).filter(Boolean);
  if (!targets.length) log(run, 'log.whiff', { moveKey: 'move.' + moveId });
  targets.forEach((e) => damageEnemy(run, e, move.damage));
  return { ok: true, turn: true };
}
