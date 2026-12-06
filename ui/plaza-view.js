// Waylight Square drawn in "2.5D": a tilted floor (tiles are wider than they are deep), buildings
// that stand up from it, everything painted back to front, soft lamplight and shadows, and a camera
// that follows the Keeper. All of it is drawn in code. The walking grid itself is data/town.js.

import { TOWN } from '../data/town.js';
import { drawSprite, frameAt } from './sprite.js';
import { drawArt } from './icon.js';
import { ICONS } from '../data/icons.js';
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

// ---------------------------------------------------------------- the ground
const PATHS = [[9, 2, 2, 8], [7, 11, 6, 2], [3, 4, 6, 1], [3, 8, 6, 1], [11, 4, 6, 1], [11, 9, 5, 1]];   // x, y, w, h in tiles
const onPath = (x, y) => PATHS.some(([px, py, w, h]) => x >= px && x < px + w && y >= py && y < py + h);

function drawGround(g, cam) {
  const x0 = Math.floor(cam.x / TW) - 1, x1 = Math.ceil((cam.x + VIEW_W) / TW) + 1;
  // the ground ends one row behind the square: beyond it are the town's rooftops and the night
  const y0 = Math.max(-1, Math.floor(cam.y / TD) - 1), y1 = Math.ceil((cam.y + VIEW_H) / TD) + 1;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const inside = x >= 0 && y >= 0 && x < TOWN.cols && y < TOWN.rows;
      const n = hash(x, y);
      const px = x * TW, py = y * TD;
      if (!inside) {                                  // dark grass around the square
        box(g, n < 0.5 ? '#15241f' : '#172821', px, py, TW, TD);
        if (n > 0.82) { box(g, '#24402f', px + 10 + n * 14, py + 12, 3, 6); box(g, '#24402f', px + 16 + n * 14, py + 9, 3, 9); }
        continue;
      }
      const path = onPath(x, y);
      box(g, path ? '#3b3a48' : '#2a2f3d', px, py, TW, TD);
      // flagstones: two courses per tile, offset, with a lit top edge
      for (let row = 0; row < 2; row++) {
        const offset = (row + y) % 2 ? 24 : 0;
        for (let i = -1; i < 2; i++) {
          const sx = px + i * 48 + offset, w = 46;
          const left = Math.max(sx, px), right = Math.min(sx + w, px + TW);
          if (right <= left) continue;
          const tone = hash(x * 3 + i, y * 2 + row, 4);
          box(g, path ? (tone < 0.5 ? '#4a485a' : '#44425a') : (tone < 0.5 ? '#333a4b' : '#303646'), left, py + row * 18 + 1, right - left, 16);
          box(g, 'rgba(255,255,255,0.05)', left, py + row * 18 + 1, right - left, 2);
        }
      }
    }
  }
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
  for (let i = 0; i < 4; i++) box(g, '#ffc65c', rx + 18 + i * 18, ry + TD / 2 - 3, 6, 6);
}

// ---------------------------------------------------------------- buildings and props
// Each is drawn from the front edge of its footprint: (left, base) = bottom-left corner.
function house(g, left, base, w, { wall, wallDark, roof, roofLight }) {
  box(g, wall, left + 3, base - 58, w - 6, 58);
  box(g, wallDark, left + 3, base - 12, w - 6, 12);
  shape(g, roof, [[left - 6, base - 56], [left + 14, base - 92], [left + w - 14, base - 92], [left + w + 6, base - 56]]);
  shape(g, roofLight, [[left + 14, base - 92], [left + w - 14, base - 92], [left + w - 18, base - 86], [left + 18, base - 86]]);
  for (let i = 1; i < 4; i++) box(g, 'rgba(0,0,0,0.22)', left - 2 + i * 3, base - 56 - i * 9, w + 4 - i * 6, 2);
}
const lamp = (g, x, y, flicker) => { box(g, '#1a1520', x - 5, y - 8, 10, 14); box(g, flicker > 0.5 ? '#ffd88a' : '#f2b552', x - 3, y - 6, 6, 10); };

const BUILDINGS = {
  home(g, left, base, w, time) {              // the Lantern House: your own house, a lantern by the door
    house(g, left - 18, base, w + 36, { wall: '#6a3f52', wallDark: '#4e2d3c', roof: '#3a2440', roofLight: '#5a3860' });
    box(g, '#2a141c', left + w / 2 - 12, base - 36, 24, 36); box(g, '#ffc65c', left + w / 2 + 6, base - 20, 3, 3);
    for (const x of [left - 6, left + w - 12]) { box(g, '#ffcf6e', x, base - 44, 18, 16); box(g, '#4e2d3c', x + 8, base - 44, 2, 16); }
    lamp(g, left + w / 2 - 22, base - 42, reducedMotion() ? 1 : Math.sin(time / 210) * 0.5 + 0.5);
  },
  storage(g, left, base, w, time) {           // the Keeping House: shutters and crates
    house(g, left, base, w, { wall: '#7a5a3a', wallDark: '#5a4029', roof: '#4a3040', roofLight: '#6a4658' });
    box(g, '#2a1c14', left + w / 2 - 11, base - 34, 22, 34); box(g, '#c9a25c', left + w / 2 + 5, base - 18, 3, 3);
    for (const x of [left + 12, left + w - 30]) { box(g, '#ffcf6e', x, base - 42, 18, 16); box(g, '#5a4029', x + 8, base - 42, 2, 16); box(g, '#5a4029', x, base - 35, 18, 2); }
    for (const [x, s] of [[left - 12, 18], [left - 4, 13], [left + w - 4, 16]]) { box(g, '#8a6a3f', x, base - s, s, s); box(g, '#5a4029', x + 2, base - s / 2 - 1, s - 4, 2); }
  },
  shop(g, left, base, w, time) {              // Wick and Twine: striped awning and a hanging lamp
    house(g, left, base, w, { wall: '#3f5f80', wallDark: '#2c445c', roof: '#2a2f4a', roofLight: '#454b6e' });
    box(g, '#10202e', left + 14, base - 38, w - 28, 26);
    for (const [i, c] of ['#d97b8f', '#e6b84f', '#7df2d0', '#c4a8ff'].entries()) box(g, c, left + 20 + i * 14, base - 26, 8, 12);
    for (let i = 0; i < 8; i++) shape(g, i % 2 ? '#f2ead8' : '#c7463c', [[left + 6 + i * (w - 12) / 8, base - 48], [left + 6 + (i + 1) * (w - 12) / 8, base - 48], [left + 6 + (i + 1) * (w - 12) / 8 + 3, base - 36], [left + 6 + i * (w - 12) / 8 + 3, base - 36]]);
    lamp(g, left + w + 8, base - 40, Math.sin(time / 170) * 0.5 + 0.5);
  },
  jobboard(g, left, base, w, time) {          // the Plea Post: a roofed board full of papers
    for (const x of [left + 6, left + w - 14]) box(g, '#4a3524', x, base - 66, 8, 66);
    box(g, '#6a4b30', left + 4, base - 62, w - 8, 40);
    shape(g, '#3c5c46', [[left - 6, base - 62], [left + w / 2, base - 86], [left + w + 6, base - 62]]);
    const flutter = reducedMotion() ? 0 : Math.round(Math.sin(time / 420));
    for (const [i, [dx, dy]] of [[12, 56], [34, 52], [58, 57], [22, 38], [48, 40]].entries()) { box(g, '#e9e2d0', left + dx, base - dy, 16, 13 + (i % 2 ? flutter : 0)); box(g, '#8a7a66', left + dx + 3, base - dy + 4, 10, 2); box(g, '#8a7a66', left + dx + 3, base - dy + 8, 7, 2); }
  },
  gate(g, left, base, w, time) {              // the Threshold: a stone arch over a stair going down
    box(g, '#07050f', left + 16, base - 52, w - 32, 52);
    for (let i = 0; i < 4; i++) box(g, `rgba(138, 106, 192, ${0.5 - i * 0.1})`, left + 22 + i * 5, base - 10 - i * 9, w - 44 - i * 10, 5);
    for (const x of [left + 2, left + w - 18]) { box(g, '#5c5870', x, base - 64, 16, 64); box(g, '#74708a', x, base - 64, 4, 64); for (let i = 1; i < 5; i++) box(g, '#3f3c50', x, base - i * 13, 16, 2); }
    shape(g, '#5c5870', [[left - 2, base - 62], [left + 14, base - 90], [left + w - 14, base - 90], [left + w + 2, base - 62], [left + w - 18, base - 62], [left + w - 28, base - 74], [left + 28, base - 74], [left + 18, base - 62]]);
    const pulse = reducedMotion() ? 0.3 : 0.22 + 0.1 * Math.sin(time / 700);
    glow(g, left + w / 2, base - 22, 46, '155, 110, 220', pulse);
  },
  trainer(g, left, base, w, time) {           // the Kindling Yard: a brazier and practice posts
    for (const x of [left + 2, left + w - 12]) { box(g, '#5a3f2a', x, base - 46, 10, 46); box(g, '#7a583a', x - 4, base - 38, 18, 6); box(g, '#c7463c', x + 1, base - 46, 8, 6); }
    box(g, '#2c2630', left + w / 2 - 16, base - 20, 32, 8); box(g, '#2c2630', left + w / 2 - 4, base - 12, 8, 12);
    const f = reducedMotion() ? 0 : Math.floor(time / 110) % 3;
    shape(g, '#e0953f', [[left + w / 2 - 13, base - 20], [left + w / 2 - 4 + f, base - 44 - f * 3], [left + w / 2 + 3, base - 30], [left + w / 2 + 9 - f, base - 40], [left + w / 2 + 13, base - 20]]);
    shape(g, '#ffd27a', [[left + w / 2 - 6, base - 20], [left + w / 2 + f - 1, base - 34 - f * 2], [left + w / 2 + 7, base - 20]]);
  }
};

const LIGHTS = { home: ['255, 198, 92', 0.24], storage: ['255, 190, 90', 0.16], shop: ['255, 200, 120', 0.18], jobboard: ['210, 230, 180', 0.08], trainer: ['255, 150, 60', 0.28] };

function lampPost(g, x, y, time, phase) {
  shadow(g, x, y, 10);
  box(g, '#1a1520', x - 2, y - 52, 4, 52);
  box(g, '#1a1520', x - 6, y - 2, 12, 4);
  lamp(g, x, y - 58, reducedMotion() ? 1 : Math.sin(time / 190 + phase) * 0.5 + 0.5);
}

// Lamp posts stand just outside the walkable square, and two at the back of your rug.
const LAMPS = [[-0.6, 1], [-0.6, 7], [-0.6, 12.6], [20.6, 1], [20.6, 7], [20.6, 12.6], [5.5, -0.4], [14.5, -0.4], [7.6, 10.4], [12.4, 10.4]];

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
    things.push({ y: base, draw: () => { shadow(g, left + w / 2, base, w * 0.62, 11); BUILDINGS[c.id](g, left, base, w, time); } });
  }
  LAMPS.forEach(([lx, ly], i) => { const x = lx * TW, y = ly * TD; things.push({ y, draw: () => lampPost(g, x, y, time, i * 1.7) }); });
  TOWN.npcs.forEach((n, i) => {
    const f = footOf(n.x, n.y);
    things.push({ y: f.y, draw: () => figure(g, n.id, f.x, f.y, 2, 24, false, frameAt(time, { phase: i + 1 })) });
  });
  (scene.visitors || []).forEach((v, i) => {
    const f = footOf(v.x, v.y);
    const size = v.size;
    const walking = scene.walking ? scene.walking('v' + i, v.x, v.y, time) : false;
    things.push({ y: f.y, draw: () => figure(g, v.species, f.x, f.y, size === 16 ? 3 : 2, size, false, frameAt(time, { walking, phase: i + 7 })) });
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
      figure(g, 'keeper:' + (side ? 'right' : k.facing), kf.x, kf.y, 2, 24, k.facing === 'left', frameAt(time, { walking: k.walking }));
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
    const x = (c.x + c.w / 2) * TW, y = (c.y + c.h) * TD - 100;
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