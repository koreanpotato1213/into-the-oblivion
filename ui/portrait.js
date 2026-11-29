// A square portrait of any monster: its pixel sprite if it has one, otherwise its map shape.
// 'voice' is the thing in the dark.

import { SPRITES } from '../data/sprites.js';
import { spriteElement } from './sprite.js';
import { drawFoeShape } from './foe-shape.js';

export function portrait(id, size = 96) {
  if (SPRITES[id]) return spriteElement(id, Math.floor(size / 24));
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  canvas.className = 'sprite';
  canvas.setAttribute('aria-hidden', 'true');
  const g = canvas.getContext('2d');
  if (id === 'voice') {
    g.fillStyle = '#05030a'; g.fillRect(0, 0, size, size);
    g.fillStyle = 'rgba(214, 194, 255, 0.55)';
    g.fillRect(size * 0.32, size * 0.42, size * 0.07, size * 0.04);
    g.fillRect(size * 0.60, size * 0.40, size * 0.07, size * 0.04);
  } else {
    g.translate(size / 2, size / 2);
    g.scale(size / 22, size / 22);
    drawFoeShape(g, id);
  }
  return canvas;
}