// The minimap: explored floor, the stairs once seen, and you. At low Sanity it lies (run.warp):
// rows slide sideways and the stairs can appear in the wrong room. Monsters are never shown.

import { BALANCE } from '../data/balance.js';
import { FLOOR } from '../systems/grid.js';

// What the minimap shows, in tile coordinates (pure, so it can be tested).
export function minimapView(run) {
  const { map, seen, warp } = run;
  const at = (x, y) => y * map.w + x;
  const shift = (y) => (warp ? warp.shift[y] : 0);
  const floors = [];
  for (let y = 0; y < map.h; y++) {
    for (let x = 0; x < map.w; x++) if (seen[at(x, y)] && map.tiles[at(x, y)] === FLOOR) floors.push({ x: x + shift(y), y });
  }
  let stairs = null;
  if (run.stairsCharted) stairs = map.stairs;                                // Cartographer: marked for good
  else if (warp && warp.fakeStairs) stairs = warp.fakeStairs;                // the lie replaces the truth
  else if (seen[at(map.stairs.x, map.stairs.y)]) stairs = map.stairs;
  return {
    floors,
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
  g.fillStyle = '#6a7390';
  for (const t of view.floors) g.fillRect(x0 + t.x * s, y0 + t.y * s, s, s);
  if (view.stairs) {
    g.fillStyle = '#c9a6ff';
    g.fillRect(x0 + view.stairs.x * s - 1, y0 + view.stairs.y * s - 1, s + 2, s + 2);
  }
  g.fillStyle = '#ffc65c';
  g.beginPath(); g.arc(x0 + (view.player.x + 0.5) * s, y0 + (view.player.y + 0.5) * s, s * 0.75, 0, Math.PI * 2); g.fill();
  g.restore();
}