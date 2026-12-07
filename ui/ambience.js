// Life in the dungeon, drawn on top of the map: fireflies that drift and blink, and slow mist over
// the dark. Only looks: no game dice, and fireflies only show over floor you can see right now, so
// they never give away an unexplored room. With reduced motion everything holds still.

import { BALANCE } from '../data/balance.js';
import { FLOOR } from '../systems/grid.js';
import { reducedMotion } from './feedback.js';

const V = BALANCE.visual;
const TINT = { brick: '170, 255, 200', plank: '255, 205, 120', tent: '255, 170, 205' };
const hash = (a, b, c = 0) => {
  let h = (a * 374761393 + b * 668265263 + c * 982451653) | 0;
  h = (h ^ (h >>> 13)) * 1274126177 | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

// In world coordinates (inside the camera transform).
export function drawFireflies(g, run, tileset, now, T) {
  const t = reducedMotion() ? 0 : now / 1000;
  const { map, visible } = run;
  const tint = TINT[tileset];
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < V.fireflies; i++) {
    // each one wanders around its own spot on this floor
    const x = hash(i, run.floor, 1) * map.w + Math.sin(t * (0.25 + hash(i, 3) * 0.35) + i) * 2.4;
    const y = hash(i, run.floor, 2) * map.h + Math.cos(t * (0.2 + hash(i, 4) * 0.3) + i * 1.7) * 1.8;
    const tx = Math.floor(x), ty = Math.floor(y);
    if (tx < 0 || ty < 0 || tx >= map.w || ty >= map.h) continue;
    const at = ty * map.w + tx;
    if (!visible[at] || map.tiles[at] !== FLOOR) continue;
    const blink = reducedMotion() ? 0.7 : Math.max(0, Math.sin(t * (1.2 + hash(i, 5) * 1.4) + i * 2.3));
    if (blink < 0.05) continue;
    const px = x * T, py = y * T;
    const halo = g.createRadialGradient(px, py, 0, px, py, 16);
    halo.addColorStop(0, `rgba(${tint}, ${0.5 * blink})`);
    halo.addColorStop(1, `rgba(${tint}, 0)`);
    g.fillStyle = halo;
    g.fillRect(px - 16, py - 16, 32, 32);
    g.fillStyle = `rgba(255, 255, 230, ${blink})`;
    g.fillRect(Math.round(px) - 1, Math.round(py) - 1, 3, 3);
  }
  g.restore();
}

// In screen coordinates: a few large soft patches of mist drifting slowly across.
export function drawMist(g, w, h, tileset, now) {
  const t = reducedMotion() ? 0 : now / 1000;
  const tint = TINT[tileset];
  for (let i = 0; i < 5; i++) {
    const r = 220 + hash(i, 9) * 160;
    const x = ((hash(i, 7) * (w + 2 * r) + t * (6 + hash(i, 8) * 8)) % (w + 2 * r)) - r;
    const y = hash(i, 6) * h + Math.sin(t * 0.1 + i) * 30;
    const mist = g.createRadialGradient(x, y, 0, x, y, r);
    mist.addColorStop(0, `rgba(${tint}, ${V.mist})`);
    mist.addColorStop(1, `rgba(${tint}, 0)`);
    g.fillStyle = mist;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
}
