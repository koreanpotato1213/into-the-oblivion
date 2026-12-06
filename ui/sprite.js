// Draws the pixel art of data/sprites.js with extra detail (see DETAIL). Sizes are given in design
// pixels (16 or 24 across), as before.
// A sprite is looked up by id ('dolmoss', 'maud'...) or 'keeper:down' / 'keeper:up' / 'keeper:right'.

import { SPRITES, KEEPER } from '../data/sprites.js';
import { BALANCE } from '../data/balance.js';
import { reducedMotion } from './feedback.js';

const cache = new Map();

export const spriteDef = (id) => (id.startsWith('keeper:') ? KEEPER[id.slice(7)] : SPRITES[id]);
export const spriteSize = (id) => spriteDef(id).rows[0].length;

// Which frame to show now. `phase` keeps neighbours out of step with each other. With reduced
// motion everything stands still (walking still shows its steps).
export function frameAt(timeMs, { walking = false, phase = 0 } = {}) {
  const A = BALANCE.pixelArt;
  if (walking) return { anim: 'walk', index: Math.floor(timeMs / A.walkFrameMs) % 4 };
  return { anim: 'idle', index: reducedMotion() ? 0 : Math.floor((timeMs + phase * 211) / A.idleFrameMs) % 2 };
}

// Every picture is drawn with three times the detail of its design (48x48, one screen pixel per pixel
// on a dungeon tile): the stair-step edges are smoothed (an EPX-style upscale of the design) and each
// colour gets light from above and shade below.
export const DETAIL = 48;

// Scale a grid of palette letters by k (2 or 3), rounding corners where two edges meet.
function upscale(rows, k) {
  const h = rows.length, w = rows[0].length;
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? '.' : rows[y][x]);
  const out = Array.from({ length: h * k }, () => new Array(w * k));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = at(x, y), A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1);
    for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) {
      // which corner (or edge) of the old pixel this new pixel sits in
      const top = j === 0, bottom = j === k - 1, left = i === 0, right = i === k - 1;
      let v = c;
      if (top && left && C === A && C !== D && A !== B) v = A;
      else if (top && right && A === B && A !== C && B !== D) v = B;
      else if (bottom && left && D === C && D !== B && C !== A) v = C;
      else if (bottom && right && B === D && B !== A && D !== C) v = D;
      out[y * k + j][x * k + i] = v;
    }
  }
  return out;
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const shadeOf = (hex, f) => 'rgb(' + rgb(hex).map((v) => Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f))).join(',') + ')';
const lightness = (hex) => rgb(hex).reduce((a, b) => a + b, 0);

function image(id, frame) {
  const key = `${id}/${frame.anim}/${frame.index}`;
  let canvas = cache.get(key);
  if (canvas) return canvas;
  const { palette, frames } = spriteDef(id);
  const base = frames[frame.anim][frame.index];
  const grid = upscale(base, DETAIL / base[0].length);
  const outline = Object.keys(palette).reduce((a, b) => (lightness(palette[a]) <= lightness(palette[b]) ? a : b));
  canvas = document.createElement('canvas');
  canvas.width = canvas.height = DETAIL;
  const g = canvas.getContext('2d');
  grid.forEach((row, y) => row.forEach((ch, x) => {
    const colour = palette[ch];
    if (!colour) return;
    let fill = colour;
    if (ch !== outline) {
      // light where a colour begins at its top, shade where it ends at its bottom
      if (grid[y - 1] && grid[y - 1][x] !== ch) fill = shadeOf(colour, 0.22);
      else if (!grid[y + 1] || grid[y + 1][x] !== ch) fill = shadeOf(colour, -0.28);
      else if (grid[y + 2] && grid[y + 2][x] !== ch) fill = shadeOf(colour, -0.12);
    }
    g.fillStyle = fill;
    g.fillRect(x, y, 1, 1);
  }));
  cache.set(key, canvas);
  return canvas;
}

const STILL = Object.freeze({ anim: 'idle', index: 0 });

// Top-left corner at (x, y). flip mirrors it (facing the other way).
export function drawSprite(g, id, x, y, scale = 1, flip = false, frame = STILL) {
  const img = image(id, frame);
  const size = spriteSize(id) * scale;
  g.save();
  g.imageSmoothingEnabled = size % DETAIL !== 0 && DETAIL % size !== 0;   // whole steps stay crisp
  g.imageSmoothingQuality = 'high';
  g.translate(Math.round(x) + (flip ? size : 0), Math.round(y));
  g.scale(flip ? -1 : 1, 1);
  g.drawImage(img, 0, 0, size, size);
  g.restore();
}

// A canvas element for the HTML screens.
export function spriteElement(id, scale = 1) {
  const size = spriteSize(id);
  const canvas = document.createElement('canvas');
  canvas.width = size * scale;
  canvas.height = size * scale;
  canvas.className = 'sprite';
  canvas.setAttribute('aria-hidden', 'true');
  drawSprite(canvas.getContext('2d'), id, 0, 0, scale);
  return canvas;
}