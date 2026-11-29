// Released companions visiting from Farlamp: they stroll around the square, never next to a place
// you use or on your rug, and you can talk to them. They cannot rejoin.

import { TOWN } from '../data/town.js';
import { Rng } from '../core/rng.js';
import { SPRITES } from '../data/sprites.js';
import { drawSprite } from './sprite.js';
import { drawFoeShape } from './foe-shape.js';
import { memberLabel } from './member-label.js';

const inRect = (x, y, r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
const grow = (r) => ({ x: r.x - 1, y: r.y - 1, w: r.w + 2, h: r.h + 2 });

// A tile a visitor may stand on.
export function visitorSpot(x, y) {
  if (x < 1 || y < 1 || x >= TOWN.cols - 1 || y >= TOWN.rows - 1) return false;
  if (TOWN.counters.some((c) => inRect(x, y, grow(c)))) return false;      // never blocks a place
  if (inRect(x, y, grow(TOWN.home))) return false;
  return !(x === TOWN.start.x && y === TOWN.start.y);
}

export function createVisitors(game, player) {
  const rng = new Rng(game.seed).fork('stroll-' + game.runCount);   // for looks: not the dungeon's dice
  const spots = [];
  for (let y = 0; y < TOWN.rows; y++) for (let x = 0; x < TOWN.cols; x++) if (visitorSpot(x, y) && !(x === player.x && y === player.y)) spots.push({ x, y });
  const list = [];
  for (const id of game.visitors) {
    const member = game.roster.departed.find((m) => m.id === id);
    if (!member || !spots.length) continue;
    const spot = spots.splice(rng.int(0, spots.length - 1), 1)[0];
    list.push({ ...spot, species: member.species, name: member.name, number: 1, talked: 0 });
  }

  const at = (x, y) => list.find((v) => v.x === x && v.y === y) || null;
  const beside = (v, p) => Math.abs(v.x - p.x) + Math.abs(v.y - p.y) <= 1;

  // one step for each visitor; one next to you waits to be talked to
  const wander = (p) => {
    for (const v of list) {
      if (beside(v, p) || rng.chance(0.35)) continue;
      const [dx, dy] = rng.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
      const nx = v.x + dx, ny = v.y + dy;
      if (visitorSpot(nx, ny) && !at(nx, ny) && !(nx === p.x && ny === p.y)) { v.x = nx; v.y = ny; }
    }
  };

  const draw = (g, ox, oy, size) => {
    for (const v of list) {
      const px = ox + v.x * size, py = oy + v.y * size;
      if (SPRITES[v.species]) drawSprite(g, v.species, px + 8, py + 8, 1);
      else { g.save(); g.translate(px + size / 2, py + size / 2); g.scale(1.5, 1.5); drawFoeShape(g, v.species); g.restore(); }
      g.fillStyle = '#c9d6ff';
      g.fillText(memberLabel(v), px + size / 2, py + 2);
    }
  };

  return { list, at, wander, draw };
}