// Draws the small pixel pictures of data/icons.js, crisp, as elements or straight onto the canvas.

import { ICONS, ITEM_ART } from '../data/icons.js';
import { h } from './dom.js';

const cache = new Map();

function picture(def) {
  let canvas = cache.get(def);
  if (canvas) return canvas;
  canvas = document.createElement('canvas');
  canvas.width = def.rows[0].length;
  canvas.height = def.rows.length;
  const g = canvas.getContext('2d');
  def.rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (!def.palette[ch]) return;
    g.fillStyle = def.palette[ch];
    g.fillRect(x, y, 1, 1);
  }));
  cache.set(def, canvas);
  return canvas;
}

function element(def, scale, cls) {
  const src = picture(def);
  const el = h('canvas', { class: 'sprite ' + cls, width: src.width * scale, height: src.height * scale, 'aria-hidden': 'true' });
  const g = el.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(src, 0, 0, el.width, el.height);
  return el;
}

export const icon = (id, scale = 2) => element(ICONS[id], scale, 'icon-' + id);
export const itemIcon = (id, scale = 3) => element(ITEM_ART[id], scale, 'item-art');

// A picture centred on (cx, cy).
export function drawArt(g, def, cx, cy, scale) {
  const src = picture(def);
  g.imageSmoothingEnabled = false;
  g.drawImage(src, Math.round(cx - src.width * scale / 2), Math.round(cy - src.height * scale / 2), src.width * scale, src.height * scale);
}
export const drawItemArt = (g, id, cx, cy, scale) => drawArt(g, ITEM_ART[id], cx, cy, scale);