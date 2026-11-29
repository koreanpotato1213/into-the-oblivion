// Grid helpers shared by dungeon-gen, ai, combat and run. Pure functions, no DOM.
// map = { w, h, tiles: Uint8Array (0 wall, 1 floor), rooms: [{x,y,w,h}], start, stairs, ... }

export const WALL = 0;
export const FLOOR = 1;

// Directions in a fixed order (also the tie-break order for enemy movement).
export const DIRS = Object.freeze({ up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] });
export const DIR_LIST = Object.freeze(Object.values(DIRS));

export const inBounds = (map, x, y) => x >= 0 && y >= 0 && x < map.w && y < map.h;
export const isFloor = (map, x, y) => inBounds(map, x, y) && map.tiles[y * map.w + x] === FLOOR;

// Walking distance (4-directional, floor only) from `from` to every tile; -1 = unreachable.
// `blocked(x, y)` optionally marks extra impassable tiles.
export function bfs(map, from, blocked = null) {
  const dist = new Int16Array(map.w * map.h).fill(-1);
  const queue = [from.x, from.y];
  dist[from.y * map.w + from.x] = 0;
  for (let q = 0; q < queue.length; q += 2) {
    const x = queue[q], y = queue[q + 1];
    const d = dist[y * map.w + x];
    for (const [dx, dy] of DIR_LIST) {
      const nx = x + dx, ny = y + dy;
      if (!isFloor(map, nx, ny) || dist[ny * map.w + nx] !== -1) continue;
      if (blocked && blocked(nx, ny)) continue;
      dist[ny * map.w + nx] = d + 1;
      queue.push(nx, ny);
    }
  }
  return dist;
}

// Index of the room containing (x, y), or -1 (corridor / wall).
export function roomIndexAt(map, x, y) {
  return map.rooms.findIndex((r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
}
