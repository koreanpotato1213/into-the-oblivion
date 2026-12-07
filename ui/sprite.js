// Draws the character art of data/sprites.js (20x20, shown at x3 in the world), crisp at whole-number scales.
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

function image(id, frame) {
  const key = `${id}/${frame.anim}/${frame.index}`;
  let canvas = cache.get(key);
  if (canvas) return canvas;
  const { palette, frames } = spriteDef(id);
  const rows = frames[frame.anim][frame.index];
  canvas = document.createElement('canvas');
  canvas.width = rows[0].length;
  canvas.height = rows.length;
  const g = canvas.getContext('2d');
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (!palette[row[x]]) continue;
      g.fillStyle = palette[row[x]];
      g.fillRect(x, y, 1, 1);
    }
  });
  cache.set(key, canvas);
  return canvas;
}

const STILL = Object.freeze({ anim: 'idle', index: 0 });

// Top-left corner at (x, y). flip mirrors it (facing the other way).
export function drawSprite(g, id, x, y, scale = 1, flip = false, frame = STILL) {
  const img = image(id, frame);
  const size = spriteSize(id) * scale;
  g.save();
  g.imageSmoothingEnabled = !Number.isInteger(scale);   // whole steps stay crisp; smaller pictures are smoothed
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