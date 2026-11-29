// Which tiles each move category covers, from any monster's position. The same function drives your
// attacks, the on-screen preview and what wild monsters can reach. No DOM.

import { BALANCE } from '../data/balance.js';
import { DIRS, isFloor, roomIndexAt, bfs } from './grid.js';

const R = BALANCE.moveRules;
const AROUND = Object.freeze([[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]);

const floorOnly = (map, tiles) => tiles.filter((t) => isFloor(map, t.x, t.y));

// isOccupied(x, y) says whether a monster stands there (only Line cares: it stops at the first one).
export function moveTiles(map, from, facing, category, isOccupied = () => false) {
  const { x, y } = from;
  switch (category) {
    case 'single':
    case 'multi': {
      const [dx, dy] = DIRS[facing];
      return floorOnly(map, [{ x: x + dx, y: y + dy }]);
    }
    case 'surround':
      return floorOnly(map, AROUND.map(([dx, dy]) => ({ x: x + dx, y: y + dy })));
    case 'line': {
      const [dx, dy] = DIRS[facing];
      const tiles = [];
      for (let i = 1; i <= R.lineRange; i++) {
        const tile = { x: x + dx * i, y: y + dy * i };
        if (!isFloor(map, tile.x, tile.y)) break;
        tiles.push(tile);
        if (isOccupied(tile.x, tile.y)) break;
      }
      return tiles;
    }
    case 'room': {
      const index = roomIndexAt(map, x, y);
      const tiles = [];
      if (index >= 0) {
        const room = map.rooms[index];
        for (let ty = room.y; ty < room.y + room.h; ty++) {
          for (let tx = room.x; tx < room.x + room.w; tx++) if (tx !== x || ty !== y) tiles.push({ x: tx, y: ty });
        }
        return floorOnly(map, tiles);
      }
      // in a corridor: every floor tile within a few walking steps
      const dist = bfs(map, from);
      for (let ty = y - R.corridorRadius; ty <= y + R.corridorRadius; ty++) {
        for (let tx = x - R.corridorRadius; tx <= x + R.corridorRadius; tx++) {
          if (!isFloor(map, tx, ty)) continue;
          const d = dist[ty * map.w + tx];
          if (d >= 1 && d <= R.corridorRadius) tiles.push({ x: tx, y: ty });
        }
      }
      return tiles;
    }
    default:
      return [];   // status moves cover no tiles
  }
}

const has = (tiles, p) => tiles.some((t) => t.x === p.x && t.y === p.y);

// Can a move of this category, used from `from`, reach `target` on this map? Returns the direction to
// face, or null. Single and Multi-hit need an orthogonal neighbour; Line needs a clear straight shot.
export function reaches(map, from, target, category, isOccupied) {
  if (category === 'status') return null;
  for (const dir of Object.keys(DIRS)) {
    if (has(moveTiles(map, from, dir, category, isOccupied), target)) return dir;
    if (category === 'surround' || category === 'room') break;   // facing does not matter
  }
  return null;
}
