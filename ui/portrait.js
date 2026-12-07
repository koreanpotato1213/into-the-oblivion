// A square portrait: the pixel sprite of a monster or a member of the cast; 'voice' is the thing in
// the dark.

import { drawSprite, spriteDef, spriteSize } from './sprite.js';

export function portrait(id, size = 96) {
  if (id !== 'voice' && spriteDef(id)) {
    // the largest whole-number size that fits, centred, so the pixels stay square and crisp
    const scale = Math.max(1, Math.floor(size / spriteSize(id)));
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    canvas.className = 'sprite';
    canvas.setAttribute('aria-hidden', 'true');
    const side = spriteSize(id) * scale;
    drawSprite(canvas.getContext('2d'), id, (size - side) / 2, (size - side) / 2, scale);
    return canvas;
  }
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  canvas.className = 'sprite';
  canvas.setAttribute('aria-hidden', 'true');
  const g = canvas.getContext('2d');
  g.fillStyle = '#05030a'; g.fillRect(0, 0, size, size);
  g.fillStyle = 'rgba(214, 194, 255, 0.55)';
  g.fillRect(size * 0.32, size * 0.42, size * 0.07, size * 0.04);
  g.fillRect(size * 0.60, size * 0.40, size * 0.07, size * 0.04);
  return canvas;
}