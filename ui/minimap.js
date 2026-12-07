// The minimap: explored floor and you; the room you are in is drawn brighter. Dots (D-134): items green,
// valuables yellow, monsters you can see red, the stairs grey, the job's goal cyan. Illusions are never shown.
// At low Sanity it lies (run.warp): rows slide sideways and the stairs can appear in the wrong room; now and
// then it shows the truth for a few turns (warp.clear). Monsters are never shown.

import { BALANCE } from '../data/balance.js';
import { FLOOR } from '../systems/grid.js';
import { ITEM_BY_ID } from '../data/items.js';

export const MARK_COLOURS = { item: '#5adc6a', gold: '#ffd23a', enemy: '#ff4a4a', stairs: '#a4a4b0', goal: '#4ae6ff' };

// What the minimap shows, in tile coordinates (pure, so it can be tested).
export function minimapView(run) {
  const { map, seen, visible, player: p } = run;
  const warp = run.warp && !run.warp.clear ? run.warp : null;
  const at = (x, y) => y * map.w + x;
  const shift = (y) => (warp ? warp.shift[y] : 0);
  const room = map.rooms.find((r) => p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h);
  const here = (x, y) => !!room && x >= room.x && x < room.x + room.w && y >= room.y && y < room.y + room.h;
  const floors = [];
  for (let y = 0; y < map.h; y++) {
    for (let x = 0; x < map.w; x++) if (seen[at(x, y)] && map.tiles[at(x, y)] === FLOOR) floors.push({ x: x + shift(y), y, lit: here(x, y) });
  }
  let stairs = null;
  if (run.stairsCharted) stairs = map.stairs;                                // Cartographer: marked for good
  else if (warp && warp.fakeStairs) stairs = warp.fakeStairs;                // the lie replaces the truth
  else if (seen[at(map.stairs.x, map.stairs.y)]) stairs = map.stairs;
  // real things only: phantoms are not in these lists
  const marks = [];
  for (const it of run.items) if (seen[at(it.x, it.y)]) marks.push({ x: it.x + shift(it.y), y: it.y, kind: ITEM_BY_ID[it.id] && ITEM_BY_ID[it.id].category === 'valuables' ? 'gold' : 'item' });
  for (const e of run.enemies) if (visible[at(e.x, e.y)]) marks.push({ x: e.x + shift(e.y), y: e.y, kind: 'enemy' });
  if (run.target && seen[at(run.target.x, run.target.y)]) marks.push({ x: run.target.x + shift(run.target.y), y: run.target.y, kind: 'goal' });
  return {
    floors,
    marks,
    stairs: stairs && { x: stairs.x + shift(stairs.y), y: stairs.y },
    player: { x: run.player.x + shift(run.player.y), y: run.player.y }
  };
}

export function drawMinimap(g, run, right, top) {
  const s = BALANCE.feedback.minimapScale;
  const w = run.map.w * s, h = run.map.h * s;
  const x0 = right - w, y0 = top;
  const view = minimapView(run);
  g.save();
  g.fillStyle = 'rgba(8, 9, 14, 0.72)';
  g.fillRect(x0 - 3, y0 - 3, w + 6, h + 6);
  g.beginPath(); g.rect(x0, y0, w, h); g.clip();
  for (const t of view.floors) {
    g.fillStyle = t.lit ? '#b4c2e8' : '#6a7390';     // the room you are in lights up
    g.fillRect(x0 + t.x * s, y0 + t.y * s, s, s);
  }
  const dot = (t, colour) => { g.fillStyle = colour; g.beginPath(); g.arc(x0 + (t.x + 0.5) * s, y0 + (t.y + 0.5) * s, s * 0.7, 0, Math.PI * 2); g.fill(); };
  if (view.stairs) { g.fillStyle = MARK_COLOURS.stairs; g.fillRect(x0 + view.stairs.x * s - 1, y0 + view.stairs.y * s - 1, s + 2, s + 2); }
  for (const m of view.marks) dot(m, MARK_COLOURS[m.kind]);
  g.fillStyle = '#ffffff';                           // you
  g.beginPath(); g.arc(x0 + (view.player.x + 0.5) * s, y0 + (view.player.y + 0.5) * s, s * 0.75, 0, Math.PI * 2); g.fill();
  g.restore();
}