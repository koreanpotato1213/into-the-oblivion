// The three tilesets (D-132), drawn into the pixel layer at 16px per tile (ui/pixel-layer.js). The
// pictures come from data/tile-art.js; which variant and prop a tile shows comes from a fixed hash of
// its position, so a floor looks the same every frame and no game dice are used. Flames, bulbs, water and
// drips move here. Lights are returned in full-size world pixels (48 per tile) for the light map.

import { TILE_ART } from '../data/tile-art.js';
import { pictureCanvas } from './picture.js';

export const TS = 16;           // art pixels per tile
const W = 48;                   // full-size pixels per tile (where lights are placed)

const hash = (x, y, salt = 0) => {
  let h = (x * 374761393 + y * 668265263 + salt * 982451653) | 0;
  h = (h ^ (h >>> 13)) * 1274126177 | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const pick = (list, x, y, salt) => list[Math.floor(hash(x, y, salt) * list.length)];
const put = (g, pic, x, y) => g.drawImage(pictureCanvas(pic), x * TS, y * TS);
const px = (g, colour, x, y, w = 1, h = 1) => { g.fillStyle = colour; g.fillRect(x, y, w, h); };

const RIM = { brick: '#4a7a7a', plank: '#8a6440', tent: '#7a3a5a' };

// Which prop sits on a floor tile (or none), and whether it gives light.
const FLOOR_PROPS = {
  brick: [['weed', 0.10], ['puddle', 0.07], ['glow', 0.12, '125, 242, 208'], ['grate', 0.02]],
  plank: [['pages', 0.06], ['books', 0.03], ['inkpot', 0.015]],
  tent: [['confetti', 0.08], ['popcorn', 0.03], ['ticket', 0.03]]
};

// Solid ground: unexplored rock, the space between rooms and past the map's edge all look alike (the
// top of a wall), so nothing about the layout is given away.
export function drawRock(g, dungeon, x, y) {
  put(g, pick(TILE_ART[dungeon.tileset].top, x, y, 1), x, y);
}

// One tile. wallAt(x, y) tells walls from open floor (only what you have seen counts as open).
// now: the animation clock in ms (0 holds everything still). Returns a light or null.
export function drawTile(g, dungeon, isWall, x, y, wallAt, now = 0) {
  const set = dungeon.tileset, art = TILE_ART[set];
  const ox = x * TS, oy = y * TS;
  if (isWall) {
    if (wallAt(x, y + 1)) {
      put(g, pick(art.top, x, y, 1), x, y);
      // a lit lip where the top of the wall meets open floor, so the room's edge reads clearly
      const lip = RIM[set];
      if (!wallAt(x, y - 1)) px(g, lip, ox, oy, TS, 1);
      if (!wallAt(x - 1, y)) px(g, lip, ox, oy, 1, TS);
      if (!wallAt(x + 1, y)) px(g, lip, ox + TS - 1, oy, 1, TS);
      return null;
    }
    put(g, pick(art.face, x, y, 2), x, y);                                 // a wall with open floor in front of it
    return wallDecor(g, set, x, y, ox, oy, now);
  }
  put(g, pick(art.floor, x, y, 3), x, y);
  // shade along the foot of a wall, and a little at the sides
  if (wallAt(x, y - 1)) { px(g, 'rgba(0, 0, 0, 0.45)', ox, oy, TS, 2); px(g, 'rgba(0, 0, 0, 0.2)', ox, oy + 2, TS, 2); }
  if (wallAt(x - 1, y)) px(g, 'rgba(0, 0, 0, 0.25)', ox, oy, 1, TS);
  if (wallAt(x + 1, y)) px(g, 'rgba(0, 0, 0, 0.25)', ox + TS - 1, oy, 1, TS);
  const r = hash(x, y, 40);
  let sum = 0;
  for (const [name, share, colour] of FLOOR_PROPS[set]) {
    sum += share;
    if (r >= sum) continue;
    if (name === 'glow' && !wallAt(x, y - 1)) return null;                  // glowing caps grow along a wall's foot
    put(g, art.props[name], x, y);
    if (name === 'puddle') {                                               // the water catches the light
      const s = Math.sin(now / 480 + x * 1.3 + y);
      px(g, '#9fe8e0', ox + 5 + Math.round(s * 2), oy + 8, 3, 1);
      px(g, '#6fc8c8', ox + 9 - Math.round(s * 2), oy + 10, 2, 1);
    }
    return colour ? { x: x * W + W / 2, y: y * W + 6, radius: 110, colour, strength: 0.55 + 0.15 * Math.sin(now / 900 + x) } : null;
  }
  return null;
}

function wallDecor(g, set, x, y, ox, oy, now) {
  const r = hash(x, y, 50);
  if (set === 'brick' && r < 0.2) {                                         // water runs down the wet stone
    const dx = ox + 2 + Math.floor(hash(x, y, 2) * 12);
    px(g, '#3e7a78', dx, oy + 6, 1, 9);
    const fall = ((now / 1000) * 0.7 + hash(x, y, 3)) % 1;
    px(g, '#bff8f0', dx, oy + 6 + Math.floor(fall * 9), 1, 2);
    return null;
  }
  if (set === 'brick' && r > 0.9) {                                         // a torch in a bracket
    return torch(g, ox + 8, oy + 7, now, x, '255, 170, 90');
  }
  if (set === 'plank' && r < 0.16) {                                        // a candle on the shelf
    const f = Math.sin(now / 90 + x * 3) + Math.sin(now / 37 + y);
    px(g, '#efe4c8', ox + 7, oy + 8, 2, 3);
    px(g, f > 0.6 ? '#fff4d0' : '#ffcf6e', ox + 7, oy + 6 - (f > 1 ? 1 : 0), 2, 2);
    return { x: x * W + W / 2, y: y * W + 20, radius: 150, colour: '255, 190, 110', strength: 0.75 + 0.06 * f };
  }
  if (set === 'tent') {                                                     // a string of bulbs along the tent
    const bulbs = ['#ff7a8a', '#ffd76a', '#8fe0a8', '#8ab8ff'];
    px(g, '#2c1424', ox, oy + 7, TS, 1);
    const step = Math.floor(now / 320);
    for (let i = 0; i < 3; i++) {
      const lit = (step + x * 3 + i) % 4 !== 0;                             // they chase along the string
      px(g, lit ? bulbs[(x + i) % 4] : '#3a2030', ox + 2 + i * 5, oy + 8 + (i === 1 ? 1 : 0), 2, 2);
    }
    return r < 0.4 ? { x: x * W + W / 2, y: y * W + 26, radius: 130, colour: '255, 160, 150', strength: 0.5 + 0.1 * Math.sin(now / 320 + x) } : null;
  }
  return null;
}

function torch(g, cx, cy, now, seed, colour) {
  const f = Math.floor(now / 110 + seed) % 3;
  px(g, '#3a2a1a', cx - 1, cy + 1, 2, 4);
  px(g, '#5a4a3a', cx - 2, cy + 1, 4, 1);
  px(g, '#ff8a3a', cx - 1, cy - 2 - (f === 1 ? 1 : 0), 2, 3);
  px(g, '#ffe08a', cx - (f === 2 ? 1 : 0), cy - 1, 1, 2);
  return { x: (cx / TS) * W, y: (cy / TS) * W - 6, radius: 170, colour, strength: 0.85 + 0.08 * (f - 1) };
}

export function drawStairs(g, x, y) { put(g, TILE_ART.stairs, x, y); }
