// A square portrait: a monster's pixel sprite if it has one, otherwise its map shape; 'voice' is the
// thing in the dark; a member of the cast is a simple hooded figure (pixel portraits come later).

import { SPRITES } from '../data/sprites.js';
import { spriteElement } from './sprite.js';
import { drawFoeShape } from './foe-shape.js';
import { CAST } from '../data/story.js';

export function portrait(id, size = 96) {
  if (SPRITES[id]) return spriteElement(id, Math.floor(size / 24));
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  canvas.className = 'sprite';
  canvas.setAttribute('aria-hidden', 'true');
  const g = canvas.getContext('2d');
  if (CAST[id]) {
    const { coat, trim } = CAST[id];
    const u = size / 24;
    const box = (colour, x, y, w, h) => { g.fillStyle = colour; g.fillRect(x * u, y * u, w * u, h * u); };
    box(coat, 5, 14, 14, 10); box(coat, 7, 12, 10, 2);        // shoulders
    box(coat, 7, 3, 10, 10); box(coat, 8, 2, 8, 1);           // hood
    box('#e8c9a8', 9, 5, 6, 7);                               // face
    box('#1c1420', 10, 7, 1, 1); box('#1c1420', 13, 7, 1, 1); // eyes
    box(trim, 11, 14, 2, 10); box(trim, 7, 12, 10, 1);        // trim
  } else if (id === 'voice') {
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