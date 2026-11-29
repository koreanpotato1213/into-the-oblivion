// Draws the pixel sprites of data/sprites.js, crisp (whole-number scale, no smoothing).

import { SPRITES } from '../data/sprites.js';

const cache = new Map();

function base(id) {
  let canvas = cache.get(id);
  if (canvas) return canvas;
  const { rows, palette } = SPRITES[id];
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
  cache.set(id, canvas);
  return canvas;
}

// Top-left corner at (x, y). flip mirrors it (facing the other way).
export function drawSprite(g, id, x, y, scale = 1, flip = false) {
  const img = base(id);
  g.save();
  g.imageSmoothingEnabled = false;
  g.translate(Math.round(x) + (flip ? img.width * scale : 0), Math.round(y));
  g.scale(flip ? -scale : scale, scale);
  g.drawImage(img, 0, 0);
  g.restore();
}

// A canvas element for the HTML screens.
export function spriteElement(id, scale = 1) {
  const img = base(id);
  const canvas = document.createElement('canvas');
  canvas.width = img.width * scale;
  canvas.height = img.height * scale;
  canvas.className = 'sprite';
  canvas.setAttribute('aria-hidden', 'true');
  drawSprite(canvas.getContext('2d'), id, 0, 0, scale);
  return canvas;
}