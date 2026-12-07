// Waylight Square drawn in "2.5D": a tilted floor (tiles are wider than they are deep), buildings
// that stand up from it, everything painted back to front, soft lamplight and shadows, and a camera
// that follows the Keeper. All of it is drawn in code. The walking grid itself is data/town.js.

import { TOWN } from '../data/town.js';
import { drawSprite, frameAt } from './sprite.js';
import { drawArt } from './icon.js';
import { ICONS } from '../data/icons.js';
import { TOWN_ART } from '../data/town-art.js';
import { reducedMotion } from './feedback.js';
import { t } from '../core/i18n.js';
import { pick } from './story-lines.js';
import { CAST } from '../data/story.js';
import { memberLabel } from './member-label.js';

export const TW = 48, TD = 36;         // tile width and depth on screen
const BORDER = 3;                      // tiles of scenery around the walkable square
const SKY = 96;                        // headroom for tall things at the back
const VIEW_W = 960, VIEW_H = 640;
const FONT = '14px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif';
const SMALL = '12px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif';

const WORLD = Object.freeze({ left: -BORDER * TW, right: (TOWN.cols + BORDER) * TW, top: -BORDER * TD - SKY, bottom: (TOWN.rows + BORDER) * TD });

// The point on the ground at the middle of a tile.
export const footOf = (x, y) => ({ x: x * TW + TW / 2, y: y * TD + TD * 0.72 });

// Follows the Keeper (who may be between two tiles) and stops at the edges of the scenery.
// insetRight: the part of the screen a docked panel covers.
export function plazaCamera(pos, insetRight = 0) {
  const clamp = (v, min, max) => (max < min ? (min + max) / 2 : Math.max(min, Math.min(v, max)));
  const f = footOf(pos.x, pos.y);
  return {
    x: Math.round(clamp(f.x - (VIEW_W - insetRight) / 2, WORLD.left, WORLD.right - VIEW_W + insetRight)),
    y: Math.round(clamp(f.y - VIEW_H / 2 - 30, WORLD.top, WORLD.bottom - VIEW_H))
  };
}

const hash = (x, y, s = 0) => {
  let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0;
  h = (h ^ (h >>> 13)) * 1274126177 | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const box = (g, colour, x, y, w, h) => { g.fillStyle = colour; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const shape = (g, colour, points) => { g.fillStyle = colour; g.beginPath(); points.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); };
const shadow = (g, x, y, rx, ry = rx * 0.3) => { g.fillStyle = 'rgba(0, 0, 0, 0.32)'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };

function glow(g, x, y, radius, colour, strength) {
  const light = g.createRadialGradient(x, y, 2, x, y, radius);
  light.addColorStop(0, `rgba(${colour}, ${strength})`);
  light.addColorStop(1, `rgba(${colour}, 0)`);
  g.fillStyle = light;
  g.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

// ---------------------------------------------------------------- pictures (data/town-art.js)
const pictures = new Map();
function picture(name) {
  let c = pictures.get(name);
  if (c) return c;
  const { palette, rows } = TOWN_ART[name];
  c = document.createElement('canvas');
  c.width = rows[0].length; c.height = rows.length;
  const pg = c.getContext('2d');
  rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (palette[row[x]]) { pg.fillStyle = palette[row[x]]; pg.fillRect(x, y, 1, 1); } });
  pictures.set(name, c);
  return c;
}
// Draws a picture with its ground row on y, centred on x. Returns its top-left corner.
function stand(g, name, x, y) {
  const c = picture(name), left = Math.round(x - c.width / 2), top = Math.round(y - TOWN_ART[name].base);
  g.drawImage(c, left, top);
  return { left, top };
}

// ---------------------------------------------------------------- the ground
const PATHS = [[9, 2, 2, 8], [7, 11, 6, 2], [3, 4, 6, 1], [3, 8, 6, 1], [11, 4, 6, 1], [11, 9, 5, 1]];   // x, y, w, h in tiles
const onPath = (x, y) => PATHS.some(([px, py, w, h]) => x >= px && x < px + w && y >= py && y < py + h);
// flower beds on the lawns (tile x, y); they lie flat, so you can walk over them
const BEDS = [[1, 1], [6, 1], [13, 1], [18, 5], [1, 10], [6, 6], [16, 11], [18, 12], [5, 12]];

// Ground tiles are painted once: cobbles for the streets, lawn for the rest, darker grass outside.
const tiles = new Map();
function groundTile(kind, variant) {
  const key = kind + variant;
  if (tiles.has(key)) return tiles.get(key);
  const c = document.createElement('canvas');
  c.width = TW; c.height = TD;
  const t = c.getContext('2d');
  const r = (i) => hash(variant * 31 + i, kind.length * 7, 3);
  if (kind === 'cobble') {
    box(t, '#2a2836', 0, 0, TW, TD);                                       // mortar
    for (let row = 0; row < 4; row++) {
      const h = 9, y = row * 9, shift = row % 2 ? -6 : 0;
      for (let x = shift, i = 0; x < TW; x += 12, i++) {
        const tone = r(row * 8 + i);
        box(t, tone < 0.33 ? '#5b5770' : tone < 0.66 ? '#635e78' : '#56526a', x + 1, y + 1, 10, h - 2);
        box(t, '#7d7894', x + 2, y + 1, 8, 1);                             // lit top edge
        box(t, '#433f56', x + 1, y + h - 2, 10, 1);                        // shaded bottom edge
      }
    }
  } else {
    const lawn = kind === 'lawn';
    box(t, lawn ? '#2e4d3a' : '#1d3027', 0, 0, TW, TD);
    for (let i = 0; i < 14; i++) {                                         // tufts of grass
      const x = Math.floor(r(i) * (TW - 4)), y = Math.floor(r(i + 40) * (TD - 5));
      box(t, lawn ? '#3d6248' : '#26402f', x, y + 2, 1, 3); box(t, lawn ? '#3d6248' : '#26402f', x + 2, y, 1, 5);
      box(t, lawn ? '#243e2e' : '#172820', x + 1, y + 4, 1, 1);
    }
    if (lawn && r(99) > 0.7) box(t, ['#e86a8a', '#ffd27a', '#c4a8ff'][variant % 3], Math.floor(r(98) * 40) + 4, Math.floor(r(97) * 26) + 4, 2, 2);
  }
  tiles.set(key, c);
  return c;
}

function drawGround(g, cam) {
  const x0 = Math.floor(cam.x / TW) - 1, x1 = Math.ceil((cam.x + VIEW_W) / TW) + 1;
  // the ground ends one row behind the square: beyond it are the town's rooftops and the night
  const y0 = Math.max(-1, Math.floor(cam.y / TD) - 1), y1 = Math.ceil((cam.y + VIEW_H) / TD) + 1;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const inside = x >= 0 && y >= 0 && x < TOWN.cols && y < TOWN.rows;
      const kind = !inside ? 'wild' : onPath(x, y) ? 'cobble' : 'lawn';
      g.drawImage(groundTile(kind, Math.floor(hash(x, y) * 4)), x * TW, y * TD);
      // a dark edge where a lawn meets a street, so the streets read clearly
      if (kind === 'lawn') {
        if (onPath(x, y - 1)) box(g, 'rgba(10, 12, 20, 0.45)', x * TW, y * TD, TW, 3);
        if (onPath(x - 1, y)) box(g, 'rgba(10, 12, 20, 0.35)', x * TW, y * TD, 2, TD);
        if (onPath(x + 1, y)) box(g, 'rgba(10, 12, 20, 0.35)', x * TW + TW - 2, y * TD, 2, TD);
      }
    }
  }
  for (const [bx, by] of BEDS) stand(g, 'flowers', bx * TW + TW / 2, by * TD + TD - 4);
  // a low hedge along the far edge of the square
  for (let x = -1; x <= TOWN.cols; x++) stand(g, 'bush', x * TW + TW / 2 + (x % 2) * 6, -4);
  // depth: the far side of the square sits in a little more shade
  const shade = g.createLinearGradient(0, -TD, 0, TOWN.rows * TD);
  shade.addColorStop(0, 'rgba(5, 4, 14, 0.40)');
  shade.addColorStop(0.5, 'rgba(5, 4, 14, 0.10)');
  shade.addColorStop(1, 'rgba(5, 4, 14, 0)');
  g.fillStyle = shade;
  g.fillRect(WORLD.left, -TD, WORLD.right - WORLD.left, TOWN.rows * TD + TD);

  // the Lantern House doormat, where you start
  const s = TOWN.start, rx = s.x * TW, ry = s.y * TD;
  box(g, '#5a2f45', rx + 4, ry + 4, TW * 2 - 8, TD - 8);
  box(g, '#7a4560', rx + 6, ry + 6, TW * 2 - 12, 2);
  for (let i = 0; i < 4; i++) box(g, '#ffc65c', rx + 18 + i * 18, ry + TD / 2 - 3, 6, 6);
}

// ---------------------------------------------------------------- buildings and props
// Each building is a painted picture standing on the front edge of its footprint; flames and lit glass
// are drawn over it here so they can flicker.
const flicker = (time, speed, phase = 0) => (reducedMotion() ? 1 : 0.5 + 0.5 * Math.sin(time / speed + phase) * Math.sin(time / (speed * 0.43) + phase));
const OVERLAYS = {
  home(g, at, time) {                         // the lantern by your door
    box(g, flicker(time, 210) > 0.6 ? '#fff1c8' : '#ffc65c', at.left + 65, at.top + 91, 7, 9);
  },
  jobboard(g, at, time) {                     // the little lantern on top of the board
    box(g, flicker(time, 260, 1) > 0.6 ? '#fff1c8' : '#ffc65c', at.left + 56, at.top + 5, 7, 8);
  },
  gate(g, at, time) {                         // the way down breathes a violet light
    const pulse = reducedMotion() ? 0.3 : 0.24 + 0.1 * Math.sin(time / 700);
    glow(g, at.left + 64, at.top + 84, 56, '155, 110, 220', pulse);
    box(g, `rgba(196, 168, 255, ${0.4 + pulse})`, at.left + 63, at.top + 7, 2, 13);          // the rune glows
  },
  trainer(g, at, time, base) {                // the brazier's fire
    const cx = at.left + 72, f = reducedMotion() ? 0 : Math.floor(time / 110) % 3;
    shape(g, '#e0653f', [[cx - 14, base - 21], [cx - 6 + f, base - 44 - f * 3], [cx, base - 32], [cx + 7 - f, base - 46 + f], [cx + 14, base - 21]]);
    shape(g, '#ffb347', [[cx - 9, base - 21], [cx - 2 + f, base - 38 - f * 2], [cx + 4, base - 30], [cx + 9, base - 21]]);
    shape(g, '#fff1c8', [[cx - 4, base - 21], [cx + f - 1, base - 30], [cx + 4, base - 21]]);
  }
};

const LIGHTS = { home: ['255, 198, 92', 0.24], storage: ['255, 190, 90', 0.16], shop: ['255, 200, 120', 0.18], jobboard: ['210, 230, 180', 0.08], trainer: ['255, 150, 60', 0.28] };

function lampPost(g, x, y, time, phase) {
  shadow(g, x, y, 10);
  const at = stand(g, 'lamp', x, y);
  box(g, flicker(time, 190, phase) > 0.5 ? '#ffd88a' : '#f2b552', at.left + 5, at.top + 6, 10, 9);
}

// Lamp posts stand just outside the walkable square, and two at the back of your rug.
const LAMPS = [[-0.6, 1], [-0.6, 7], [-0.6, 12.6], [20.6, 1], [20.6, 7], [20.6, 12.6], [5.5, -0.4], [14.5, -0.4], [7.6, 10.4], [12.4, 10.4]];

// Trees and bushes in the grass around the square (tile coordinates, outside the walkable part).
const SCENERY = [
  ['tree', -2.2, 0.4], ['pine', -1.4, 3.6], ['tree', -2.4, 5.8], ['bush', -1.2, 9.4], ['pine', -2, 10.8], ['tree', -1.8, 14.2],
  ['pine', 21.6, 0.2], ['tree', 22.2, 3.4], ['bush', 21.3, 5.2], ['tree', 21.8, 9.6], ['pine', 22.4, 12], ['tree', 21.4, 14.6],
  ['tree', 2.5, 15], ['bush', 5.5, 14.6], ['pine', 15.5, 15.2], ['bush', 17.4, 14.6], ['barrels', 1.6, -0.6], ['barrels', 18.4, -0.6]
];

// Dark roofs of the town beyond the square.
const TOWNSCAPE = Array.from({ length: 13 }, (_, i) => ({ x: -BORDER * TW + i * 98 + hash(i, 1) * 24, w: 70 + hash(i, 2) * 40, h: 36 + hash(i, 3) * 40 }));
function drawTownscape(g) {
  const base = -TD * 1.2;
  for (const [i, house_] of TOWNSCAPE.entries()) {
    box(g, '#12101f', house_.x, base - house_.h, house_.w, house_.h);
    shape(g, '#0d0b17', [[house_.x - 6, base - house_.h], [house_.x + house_.w / 2, base - house_.h - 26], [house_.x + house_.w + 6, base - house_.h]]);
    if (i % 3 !== 1) box(g, i % 2 ? '#6a5230' : '#4a3a2a', house_.x + 12, base - house_.h + 12, 9, 11);
  }
}

function label(g, text, x, y, colour = '#e8ecf4', font = FONT) {
  g.font = font;
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.lineWidth = 4;
  g.strokeStyle = 'rgba(10, 9, 18, 0.85)';
  g.strokeText(text, x, y);
  g.fillStyle = colour;
  g.fillText(text, x, y);
}

// A figure standing on the middle of a tile: shadow, then the sprite with its feet on the ground.
function figure(g, id, x, y, scale, size, flip, frame) {
  shadow(g, x, y, size * scale * 0.3);
  drawSprite(g, id, x - (size * scale) / 2, y - size * scale + 5, scale, flip, frame);
}

// scene: { keeper: { x, y, facing, walking }, visitors: [...], walking(key, x, y, time) }
export function drawPlaza(g, scene, time) {
  const cam = plazaCamera(scene.keeper, scene.insetRight || 0);
  g.fillStyle = '#0b0a14';
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  g.save();
  g.translate(-cam.x, -cam.y);
  g.imageSmoothingEnabled = false;

  drawTownscape(g);
  drawGround(g, cam);

  // everything that stands up, painted from the back to the front
  const things = [];
  for (const c of TOWN.counters) {
    const left = c.x * TW, base = (c.y + c.h) * TD - 2, w = c.w * TW;
    // sorted by the middle of its row, so someone standing beside it is drawn in front
    things.push({ y: base - TD / 2, draw: () => {
      shadow(g, left + w / 2, base, w * 0.66, 11);
      const at = stand(g, c.id, left + w / 2, base);
      if (OVERLAYS[c.id]) OVERLAYS[c.id](g, at, time, base);
    } });
  }
  for (const [name, sx, sy] of SCENERY) {
    const x = sx * TW, y = sy * TD;
    things.push({ y, draw: () => { shadow(g, x, y, TOWN_ART[name].rows[0].length * 0.32, 5); stand(g, name, x, y); } });
  }
  LAMPS.forEach(([lx, ly], i) => { const x = lx * TW, y = ly * TD; things.push({ y, draw: () => lampPost(g, x, y, time, i * 1.7) }); });
  TOWN.npcs.forEach((n, i) => {
    const f = footOf(n.x, n.y);
    things.push({ y: f.y, draw: () => figure(g, n.id, f.x, f.y, 1, 48, false, frameAt(time, { phase: i + 1 })) });
  });
  (scene.visitors || []).forEach((v, i) => {
    const f = footOf(v.x, v.y);
    const size = v.size;
    const walking = scene.walking ? scene.walking('v' + i, v.x, v.y, time) : false;
    things.push({ y: f.y, draw: () => figure(g, v.species, f.x, f.y, 1, size, false, frameAt(time, { walking, phase: i + 7 })) });
  });
  const k = scene.keeper;
  const kf = footOf(k.x, k.y);
  const side = k.facing === 'left' || k.facing === 'right';
  things.push({
    y: kf.y + 0.5,
    draw: () => {
      // a pool of your own lantern light, so you are always easy to find
      g.fillStyle = 'rgba(255, 198, 92, 0.22)'; g.beginPath(); g.ellipse(kf.x, kf.y, 30, 12, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(255, 214, 140, 0.75)'; g.lineWidth = 2; g.stroke();
      figure(g, 'keeper:' + (side ? 'right' : k.facing), kf.x, kf.y, 1, 48, k.facing === 'left', frameAt(time, { walking: k.walking }));
    }
  });
  things.sort((a, b) => a.y - b.y).forEach((thing) => thing.draw());

  // soft light, added on top
  g.globalCompositeOperation = 'lighter';
  LAMPS.forEach(([lx, ly], i) => glow(g, lx * TW, ly * TD - 56, 90, '255, 180, 90', reducedMotion() ? 0.14 : 0.13 + 0.025 * Math.sin(time / 230 + i)));
  // the far sky has a faint glow, so the rooftops stand out against it
  glow(g, (TOWN.cols * TW) / 2, WORLD.top + 10, 620, '70, 52, 110', 0.35);
  for (const c of TOWN.counters) if (LIGHTS[c.id]) glow(g, (c.x + c.w / 2) * TW, (c.y + c.h) * TD - 26, 100, ...LIGHTS[c.id]);
  glow(g, kf.x + (k.facing === 'left' ? -18 : 18), kf.y - 20, 76, '255, 198, 92', 0.18);   // your lantern
  // drifting motes of light
  const still = reducedMotion();
  for (let i = 0; i < 36; i++) {
    const t0 = still ? 0 : time / 1000;
    const x = WORLD.left + hash(i, 5) * (WORLD.right - WORLD.left) + Math.sin(t0 * 0.6 + i) * 14;
    const y = WORLD.bottom - ((hash(i, 6) * (WORLD.bottom - WORLD.top) + t0 * (6 + hash(i, 7) * 8)) % (WORLD.bottom - WORLD.top));
    box(g, `rgba(255, 205, 120, ${still ? 0.3 : 0.2 + 0.3 * Math.abs(Math.sin(t0 * 1.7 + i))})`, x, y, 3, 3);
  }
  g.globalCompositeOperation = 'source-over';

  // names
  // each name with a picture of what the place is for
  for (const c of TOWN.counters) {
    const x = (c.x + c.w / 2) * TW, y = (c.y + c.h) * TD - 2 - TOWN_ART[c.id].base + 2;   // just above the roof
    g.font = FONT;
    const half = g.measureText(t(c.labelKey)).width / 2;
    box(g, 'rgba(12, 11, 22, 0.8)', x - half - 34, y - 19, half * 2 + 46, 26);
    drawArt(g, ICONS[c.sign], x - half - 15, y - 6, 2);
    label(g, t(c.labelKey), x + 8, y);
  }
  for (const n of TOWN.npcs) { const f = footOf(n.x, n.y); label(g, pick(CAST[n.id]), f.x, f.y - 50, '#ffd9a0', SMALL); }
  // your companions in warm white; visitors from Farlamp say so, in blue
  for (const v of scene.visitors || []) {
    const f = footOf(v.x, v.y);
    const away = v.kind === 'visitor';
    label(g, away ? t('town.fromFarlamp', { name: memberLabel(v) }) : memberLabel(v), f.x, f.y - 50, away ? '#a9c4ff' : '#f4ecd8', SMALL);
  }
  g.restore();
  return cam;
}