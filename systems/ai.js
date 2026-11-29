// Wild monster AI. After every player turn each one acts once:
//  - asleep (Nodding Powder): skip and count down
//  - if one of its attack moves can reach you on the actual map (and has Focus): attack at once,
//    picking the highest average damage
//  - otherwise, if it has noticed you (walking distance <= sight): step closer
// Attacks never hit other wild monsters. Choosing needs no dice, so a run is decided by the seed
// and your inputs.

import { BALANCE } from '../data/balance.js';
import { MOVES, attackMoves } from '../data/moves.js';
import { SPECIES_BY_ID } from '../data/species.js';
import { bfs, DIR_LIST, isFloor } from './grid.js';
import { reaches } from './targeting.js';
import { enemyAttack, forgottenAttack, hitDamage, wildDamage } from './combat.js';
import { lead, statOf } from './team.js';

// The move this monster would use right now, or null.
export function chooseAttack(run, enemy) {
  const species = SPECIES_BY_ID[enemy.type];
  const guard = statOf(lead(run), 'guard');
  const occupied = (x, y) => (x === run.player.x && y === run.player.y) || run.enemies.some((o) => o !== enemy && o.x === x && o.y === y);
  let best = null, bestValue = 0;
  for (const id of attackMoves(enemy.type)) {
    if (enemy.focus[id] <= 0) continue;
    const move = MOVES[id];
    if (!reaches(run.map, enemy, run.player, move.category, occupied)) continue;
    const value = wildDamage(hitDamage(move, species.power, guard), run.cfg) * (move.category === 'multi' ? BALANCE.moveRules.multiAverage : 1);
    if (value > bestValue) { best = id; bestValue = value; }
  }
  return best;
}

export function enemyPhase(run) {
  const { map, player: p } = run;
  const dist = bfs(map, { x: p.x, y: p.y });
  const occupied = (x, y) => (x === p.x && y === p.y) || run.enemies.some((e) => e.x === x && e.y === y);

  for (const e of run.enemies) {
    if (lead(run).hp <= 0) break;   // the companion has fallen; the next one steps in after this phase
    if (e.weak && --e.weak.turns < 0) delete e.weak;
    if (e.sleep > 0) { e.sleep--; continue; }
    if (e.horror) {   // the Forgotten only reach what is right next to them
      if (Math.abs(e.x - p.x) + Math.abs(e.y - p.y) === 1) { forgottenAttack(run, e); continue; }
    } else {
      const attack = chooseAttack(run, e);
      if (attack) { enemyAttack(run, e, attack); continue; }
    }
    const d = dist[e.y * map.w + e.x];
    if (d <= 1 || d > run.cfg.enemySight) continue;
    for (const [dx, dy] of DIR_LIST) {
      const nx = e.x + dx, ny = e.y + dy;
      if (!isFloor(map, nx, ny) || dist[ny * map.w + nx] !== d - 1 || occupied(nx, ny)) continue;
      e.x = nx; e.y = ny;
      break;
    }
  }
}