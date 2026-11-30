// Monsters strolling around the square: up to four of your own companions (a different pick after
// each trip) and any released ones visiting from Farlamp. They never stand next to a place you use
// or on your rug, and you can talk to them.

import { TOWN } from '../data/town.js';
import { Rng } from '../core/rng.js';
import { spriteSize } from './sprite.js';
import { companionsOut, memberById } from '../systems/roster.js';

const inRect = (x, y, r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
const grow = (r) => ({ x: r.x - 1, y: r.y - 1, w: r.w + 2, h: r.h + 2 });

// A tile a visitor may stand on.
export function visitorSpot(x, y) {
  if (x < 1 || y < 1 || x >= TOWN.cols - 1 || y >= TOWN.rows - 1) return false;
  if (TOWN.counters.some((c) => inRect(x, y, grow(c)))) return false;      // never blocks a place
  if (TOWN.npcs.some((n) => n.x === x && n.y === y)) return false;
  if (inRect(x, y, grow(TOWN.home))) return false;
  return !(x === TOWN.start.x && y === TOWN.start.y);
}

export function createVisitors(game, player) {
  const rng = new Rng(game.seed).fork('stroll-' + game.runCount);   // for looks: not the dungeon's dice
  const spots = [];
  for (let y = 0; y < TOWN.rows; y++) for (let x = 0; x < TOWN.cols; x++) if (visitorSpot(x, y) && !(x === player.x && y === player.y)) spots.push({ x, y });
  const list = [];
  const place = (member, kind) => {
    if (!member || !spots.length) return;
    const spot = spots.splice(rng.int(0, spots.length - 1), 1)[0];
    list.push({ ...spot, kind, memberId: member.id, species: member.species, size: spriteSize(member.species), name: member.name, number: 1, talked: 0 });
  };
  for (const id of companionsOut(game.roster, game.seed, game.runCount)) place(memberById(game.roster, id), 'companion');
  for (const id of game.visitors) place(game.roster.departed.find((m) => m.id === id), 'visitor');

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

  return { list, at, wander };
}