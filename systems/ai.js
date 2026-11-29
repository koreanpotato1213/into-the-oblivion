// Enemy AI: simple chase. After every player turn each enemy acts once:
//  - asleep (Nodding Powder): skip and count down
//  - walking distance to the player > sight: stand still
//  - next to the player: attack
//  - otherwise: step to a free neighbouring tile that is closer to the player
// No randomness, so a run is fully determined by the seed and the player's inputs.

import { bfs, DIR_LIST, isFloor } from './grid.js';
import { enemyAttack } from './combat.js';

export function enemyPhase(run) {
  const { map, player: p } = run;
  const dist = bfs(map, { x: p.x, y: p.y });
  const occupied = (x, y) => (x === p.x && y === p.y) || run.enemies.some((e) => e.x === x && e.y === y);

  for (const e of run.enemies) {
    if (e.sleep > 0) { e.sleep--; continue; }
    const d = dist[e.y * map.w + e.x];
    if (d < 0 || d > run.cfg.enemySight) continue;
    if (d === 1) { enemyAttack(run, e); continue; }
    for (const [dx, dy] of DIR_LIST) {
      const nx = e.x + dx, ny = e.y + dy;
      if (!isFloor(map, nx, ny) || dist[ny * map.w + nx] !== d - 1 || occupied(nx, ny)) continue;
      e.x = nx; e.y = ny;
      break;
    }
  }
}
