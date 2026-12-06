// Dungeon generation: rooms + corridors on a grid, then enemies, items and the target.
// Everything is driven by the Rng passed in (same seed -> same floor). No DOM.

import { MOVES, attackMoves } from '../data/moves.js';
import { SPECIES_BY_ID } from '../data/species.js';

import { FLOOR, bfs } from './grid.js';

const overlaps = (a, b, gap) =>
  a.x < b.x + b.w + gap && a.x + a.w + gap > b.x && a.y < b.y + b.h + gap && a.y + a.h + gap > b.y;

const center = (r) => ({ x: r.x + (r.w >> 1), y: r.y + (r.h >> 1) });

function carveLine(tiles, W, x0, y0, x1, y1) {
  const stepX = Math.sign(x1 - x0), stepY = Math.sign(y1 - y0);
  let x = x0, y = y0;
  tiles[y * W + x] = FLOOR;
  while (x !== x1) { x += stepX; tiles[y * W + x] = FLOOR; }
  while (y !== y1) { y += stepY; tiles[y * W + x] = FLOOR; }
}

// 4-6 rooms (cfg) joined by L-shaped corridors, plus the player start and ONE staircase
// (in the room farthest from the start by walking distance).
export function generateFloor(rng, cfg) {
  const W = cfg.gridW, H = cfg.gridH;
  for (let attempt = 0; attempt < 100; attempt++) {
    const want = rng.int(cfg.minRooms, cfg.maxRooms);
    const rooms = [];
    for (let i = 0; i < 400 && rooms.length < want; i++) {
      const w = rng.int(cfg.roomMinW, cfg.roomMaxW), h = rng.int(cfg.roomMinH, cfg.roomMaxH);
      const r = { x: rng.int(1, W - w - 1), y: rng.int(1, H - h - 1), w, h };
      if (rooms.every((o) => !overlaps(r, o, cfg.roomGap))) rooms.push(r);
    }
    if (rooms.length < cfg.minRooms) continue;

    rooms.sort((a, b) => a.x - b.x || a.y - b.y); // neighbours in x order keep corridors short
    const tiles = new Uint8Array(W * H);
    for (const r of rooms) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) tiles[y * W + x] = FLOOR;
    for (let i = 0; i + 1 < rooms.length; i++) {
      const a = center(rooms[i]), b = center(rooms[i + 1]);
      if (rng.chance(0.5)) carveLine(tiles, W, a.x, a.y, b.x, b.y);
      else { carveLine(tiles, W, a.x, a.y, a.x, b.y); carveLine(tiles, W, a.x, b.y, b.x, b.y); }
    }

    const map = { w: W, h: H, tiles, rooms };
    map.startRoom = rng.int(0, rooms.length - 1);
    map.start = center(rooms[map.startRoom]);
    const dist = bfs(map, map.start);
    let best = -1, bestRoom = -1;
    rooms.forEach((r, i) => {
      if (i === map.startRoom) return;
      const c = center(r);
      if (dist[c.y * W + c.x] > best) { best = dist[c.y * W + c.x]; bestRoom = i; }
    });
    map.stairsRoom = bestRoom;
    const sr = rooms[bestRoom];
    map.stairs = { x: rng.int(sr.x, sr.x + sr.w - 1), y: rng.int(sr.y, sr.y + sr.h - 1) };
    return map;
  }
  throw new Error('dungeon-gen: could not place enough rooms');
}

export function weightedPick(rng, weights) {
  const entries = Object.entries(weights).filter(([, w]) => w > 0);
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = rng.next() * total;
  for (const [id, w] of entries) { r -= w; if (r < 0) return id; }
  return entries[entries.length - 1][0];
}

// A wild monster: a native species with less HP and limited Focus for its own attack moves.
export function createWild(id, type, x, y, cfg) {
  const hp = Math.max(1, Math.floor(SPECIES_BY_ID[type].hp * cfg.wild.hpMult));
  const focus = Object.fromEntries(attackMoves(type).map((m) => [m, Math.max(1, Math.floor(MOVES[m].maxFocus * cfg.wild.focusMult))]));
  return { id, type, x, y, hp, maxHp: hp, focus, sleep: 0 };
}

// Enemies (4-8, never in the start room), floor items, and the target (only when withTarget).
export function populateFloor(map, rng, cfg, floorNo, withTarget) {
  const taken = new Set([`${map.start.x},${map.start.y}`, `${map.stairs.x},${map.stairs.y}`]);
  const freeTile = (roomIdxs) => {
    for (let i = 0; i < 200; i++) {
      const r = map.rooms[rng.pick(roomIdxs)];
      const x = rng.int(r.x, r.x + r.w - 1), y = rng.int(r.y, r.y + r.h - 1);
      if (!taken.has(`${x},${y}`)) { taken.add(`${x},${y}`); return { x, y }; }
    }
    return null;
  };
  const all = map.rooms.map((r, i) => i);
  const notStart = all.filter((i) => i !== map.startRoom);

  const weights = cfg.enemyWeights[floorNo] || cfg.enemyWeights[Math.max(...Object.keys(cfg.enemyWeights).map(Number))];
  const enemies = [];
  const nEnemies = rng.int(cfg.enemiesMin, cfg.enemiesMax);
  for (let i = 0; i < nEnemies; i++) {
    const pos = freeTile(notStart);
    if (!pos) break;
    const type = weightedPick(rng, weights);
    enemies.push(createWild(i, type, pos.x, pos.y, cfg));
  }

  const items = [];
  const nItems = rng.int(cfg.itemsMin, cfg.itemsMax);
  for (let i = 0; i < nItems; i++) {
    const pos = freeTile(all);
    if (!pos) break;
    items.push({ x: pos.x, y: pos.y, id: weightedPick(rng, cfg.lootWeights) });
  }

  let target = null;
  if (withTarget) {
    const preferred = notStart.filter((i) => i !== map.stairsRoom);
    target = freeTile(preferred.length ? preferred : notStart);
  }
  return { enemies, items, target };
}
