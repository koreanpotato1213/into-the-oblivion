// Waylight Square (D-132): drawn small at 16px per tile into the pixel layer and shown x3, like the
// dungeons. Lawns, cobbled streets, painted buildings and props (data/town-art.js), everyone painted back
// to front, then night light from the lamps, windows and your lantern. Names are drawn at full size on
// top. The walking grid itself is data/town.js.

import { TOWN } from '../data/town.js';
import { drawSprite, frameAt } from './sprite.js';
import { drawArt } from './icon.js';
import { ICONS } from '../data/icons.js';
import { TOWN_ART, TOWN_GROUND } from '../data/town-art.js';
import { reducedMotion } from './feedback.js';
import { t } from '../core/i18n.js';
import { pick } from './story-lines.js';
import { CAST } from '../data/story.js';
import { memberLabel } from './member-label.js';
import { pictureCanvas } from './picture.js';
import { createPixelLayer, snap, PX } from './pixel-layer.js';
import { createLighting } from './lighting.js';

export const TW = 48;                  // one tile on screen (16 art pixels at x3)
const S = TW / PX;                     // one tile in art pixels
const BORDER = 3;                      // tiles of scenery around the walkable square
const VIEW_W = 960, VIEW_H = 640;
const FONT = '14px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif';
const SMALL = '12px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif';
const NIGHT = 'rgb(62, 70, 116)';      // how bright the square is away from any light

const WORLD = Object.freeze({ left: -BORDER * TW, right: (TOWN.cols + BORDER) * TW, top: -BORDER * TW, bottom: (TOWN.rows + BORDER) * TW });

// The point on the ground at the middle of a tile (screen pixels in the world).
export const footOf = (x, y) => ({ x: x * TW + TW / 2, y: y * TW + TW - 6 });

// Follows the Keeper (who may be between two tiles) and stops at the edges of the scenery.
// insetRight: the part of the screen a docked panel covers.
export function plazaCamera(pos, insetRight = 0) {
  const clamp = (v, min, max) => (max < min ? (min + max) / 2 : Math.max(min, Math.min(v, max)));
  const f = footOf(pos.x, pos.y);
  return {
    x: Math.round(clamp(f.x - (VIEW_W - insetRight) / 2, WORLD.left, WORLD.right - VIEW_W + insetRight)),
    y: Math.round(clamp(f.y - VIEW_H / 2, WORLD.top, WORLD.bottom - VIEW_H))
  };
}

const hash = (x, y, s = 0) => {
  let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0;
  h = (h ^ (h >>> 13)) * 1274126177 | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const box = (g, colour, x, y, w, h) => { g.fillStyle = colour; g.fillRect(Math.round(x), Math.round(y), w, h); };
// a flat oval shadow in art pixels
const shadow = (g, x, y, w) => { box(g, 'rgba(0, 0, 0, 0.3)', x - w / 2, y - 1, w, 2); box(g, 'rgba(0, 0, 0, 0.3)', x - w / 2 + 1, y + 1, w - 2, 1); };

// Draws a picture with its ground row on y, centred on x (art pixels). Returns its top-left corner.
function stand(g, name, x, y) {
  const pic = TOWN_ART[name], c = pictureCanvas(pic);
  const left = Math.round(x - c.width / 2), top = Math.round(y - pic.base);
  g.drawImage(c, left, top);
  return { left, top };
}

// ---------------------------------------------------------------- the ground
const PATHS = [[9, 2, 2, 8], [7, 11, 6, 2], [3, 4, 6, 1], [3, 8, 6, 1], [11, 4, 6, 1], [11, 9, 5, 1]];   // x, y, w, h in tiles
const onPath = (x, y) => PATHS.some(([px, py, w, h]) => x >= px && x < px + w && y >= py && y < py + h);
// flower beds on the lawns (tile x, y); they lie flat, so you can walk over them
const BEDS = [[1, 1], [6, 1], [13, 1], [18, 5], [1, 10], [6, 6], [16, 11], [18, 12], [5, 12]];

function drawGround(g, cam) {
  const x0 = Math.floor(cam.x / TW) - 1, x1 = Math.ceil((cam.x + VIEW_W) / TW) + 1;
  const y0 = Math.floor(cam.y / TW) - 1, y1 = Math.ceil((cam.y + VIEW_H) / TW) + 1;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const inside = x >= 0 && y >= 0 && x < TOWN.cols && y < TOWN.rows;
      const kind = !inside ? 'wild' : onPath(x, y) ? 'street' : 'lawn';
      const list = TOWN_GROUND[kind];
      g.drawImage(pictureCanvas(list[Math.floor(hash(x, y) * list.length)]), x * S, y * S);
      // a kerb where a street meets the lawn, so the streets read clearly
      if (kind === 'lawn') {
        if (onPath(x, y - 1)) box(g, 'rgba(10, 12, 20, 0.4)', x * S, y * S, S, 1);
        if (onPath(x - 1, y)) box(g, 'rgba(10, 12, 20, 0.3)', x * S, y * S, 1, S);
        if (onPath(x + 1, y)) box(g, 'rgba(10, 12, 20, 0.3)', x * S + S - 1, y * S, 1, S);
      }
    }
  }
  for (const [bx, by] of BEDS) stand(g, 'flowers', bx * S + S / 2, by * S + S - 3);
  // the Lantern House doormat, where you start
  const s = TOWN.start, rx = s.x * S, ry = s.y * S;
  box(g, '#5a2f45', rx + 2, ry + 3, S * 2 - 4, S - 6);
  box(g, '#7a4560', rx + 3, ry + 4, S * 2 - 6, 1);
  for (let i = 0; i < 4; i++) box(g, '#ffc65c', rx + 6 + i * 6, ry + S / 2 - 1, 2, 2);
}

// ---------------------------------------------------------------- buildings and props
// Flames and lit glass are drawn over the pictures so they can flicker; `lights` collects where light
// falls (art pixels, turned into screen pixels later).
const flicker = (time, speed, phase = 0) => (reducedMotion() ? 1 : 0.5 + 0.5 * Math.sin(time / speed + phase) * Math.sin(time / (speed * 0.43) + phase));
const WARM = '255, 196, 120';
const OVERLAYS = {
  home(g, at, time, lights) {                 // the lantern by your door, and the windows
    box(g, flicker(time, 210) > 0.6 ? '#fff1c8' : '#ffc65c', at.left + 23, at.top + 35, 2, 4);
    lights.push([at.left + 24, at.top + 37, 120, WARM, 0.8], [at.left + 13, at.top + 35, 90, WARM, 0.5], [at.left + 42, at.top + 35, 90, WARM, 0.5], [at.left + 28, at.top + 17, 70, WARM, 0.4]);
  },
  storage(g, at, time, lights) { lights.push([at.left + 13, at.top + 31, 90, WARM, 0.5], [at.left + 41, at.top + 31, 90, WARM, 0.5]); },
  shop(g, at, time, lights) { lights.push([at.left + 20, at.top + 34, 130, '255, 220, 160', 0.65]); },
  jobboard(g, at, time, lights) {             // the little lantern on top of the board
    box(g, flicker(time, 260, 1) > 0.6 ? '#fff1c8' : '#ffc65c', at.left + 20, at.top + 1, 3, 3);
    lights.push([at.left + 21, at.top + 2, 110, WARM, 0.6]);
  },
  gate(g, at, time, lights) {                 // the way down breathes a violet light
    const pulse = reducedMotion() ? 0.6 : 0.5 + 0.2 * Math.sin(time / 700);
    box(g, `rgba(196, 168, 255, ${pulse})`, at.left + 23, at.top + 2, 1, 4);
    lights.push([at.left + 23, at.top + 32, 150, '160, 110, 230', pulse]);
  },
  trainer(g, at, time, lights) {              // the brazier's fire
    const cx = at.left + 25, top = at.top + TOWN_ART.trainer.base - 8, f = reducedMotion() ? 0 : Math.floor(time / 110) % 3;
    box(g, '#e0653f', cx - 4, top - 3, 9, 3);
    box(g, '#e0653f', cx - 3 + f, top - 6, 3, 3); box(g, '#e0653f', cx + 1 - f, top - 7, 2, 4);
    box(g, '#ffb347', cx - 2, top - 3, 5, 2); box(g, '#ffb347', cx - 1 + f, top - 5, 2, 2);
    box(g, '#fff1c8', cx, top - 2, 1, 1);
    lights.push([cx, top - 3, 170, '255, 150, 70', 0.9]);
  }
};

// Lamp posts stand just outside the walkable square, and two at the back of your rug (tile coordinates).
const LAMPS = [[-0.6, 1], [-0.6, 7], [-0.6, 12.6], [20.6, 1], [20.6, 7], [20.6, 12.6], [5.5, -0.4], [14.5, -0.4], [7.6, 10.4], [12.4, 10.4]];

// Trees, bushes and barrels in the grass around the square (tile coordinates, outside the walkable part).
const SCENERY = [
  ['tree', -2.2, 0.4], ['pine', -1.4, 3.6], ['tree', -2.4, 5.8], ['bush', -1.2, 9.4], ['pine', -2, 10.8], ['tree', -1.8, 14.2],
  ['pine', 21.6, 0.2], ['tree', 22.2, 3.4], ['bush', 21.3, 5.2], ['tree', 21.8, 9.6], ['pine', 22.4, 12], ['tree', 21.4, 14.6],
  ['tree', 2.5, 15], ['bush', 5.5, 14.6], ['pine', 15.5, 15.2], ['bush', 17.4, 14.6], ['barrels', 1.6, -0.6], ['barrels', 18.4, -0.6],
  ['tree', 3.5, -1.6], ['pine', 8, -2], ['tree', 12.5, -1.8], ['pine', 16.5, -2.2], ['bush', 0.5, -0.8], ['bush', 19.5, -0.8]
];
// a low hedge along the far edge of the square
for (let x = -1; x <= TOWN.cols; x += 1) SCENERY.push(['bush', x + 0.5 + (x % 2) * 0.12, -0.1]);

// A figure standing on a tile (x, y may be between tiles): 20px pictures stand 2px left of and 4px above it.
function figure(g, id, x, y, flip, frame) {
  shadow(g, x * S + S / 2, y * S + S - 2, 10);
  drawSprite(g, id, Math.round(x * S) - 2, Math.round(y * S) - 4, 1, flip, frame);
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

const layer = createPixelLayer(VIEW_W, VIEW_H);
const lighting = createLighting(VIEW_W, VIEW_H);

// scene: { keeper: { x, y, facing, walking }, visitors: [...], walking(key, x, y, time), insetRight }
export function drawPlaza(g, scene, time) {
  const raw = plazaCamera(scene.keeper, scene.insetRight || 0);
  const cam = { x: snap(raw.x), y: snap(raw.y) };
  const p = layer.begin(cam.x, cam.y, '#13241c');
  drawGround(p, cam);

  // everything that stands up, painted from the back to the front
  const lights = [];
  const things = [];
  const tops = {};
  for (const c of TOWN.counters) {
    const x = (c.x + c.w / 2) * S, base = (c.y + c.h) * S;
    // sorted by the middle of its row, so someone standing beside it is drawn in front
    things.push({ y: base - S / 2, draw: () => {
      shadow(p, x, base, c.w * S + 6);
      const at = stand(p, c.id, x, base);
      tops[c.id] = at.top;
      if (OVERLAYS[c.id]) OVERLAYS[c.id](p, at, time, lights);
    } });
  }
  for (const [name, sx, sy] of SCENERY) {
    const x = sx * S, y = sy * S;
    things.push({ y, draw: () => { shadow(p, x, y, TOWN_ART[name].rows[0].length * 0.6); stand(p, name, x, y); } });
  }
  LAMPS.forEach(([lx, ly], i) => {
    const x = lx * S, y = ly * S;
    things.push({ y, draw: () => {
      const at = stand(p, 'lamp', x, y);
      const f = flicker(time, 190, i * 1.7);
      box(p, f > 0.5 ? '#ffe7a8' : '#ffc65c', at.left + 2, at.top + 2, 4, 4);
      lights.push([at.left + 4, at.top + 4, 190, WARM, 0.75 + 0.1 * f]);
    } });
  });
  TOWN.npcs.forEach((n, i) => things.push({ y: n.y * S + S - 1, draw: () => figure(p, n.id, n.x, n.y, false, frameAt(time, { phase: i + 1 })) }));
  (scene.visitors || []).forEach((v, i) => {
    const walking = scene.walking ? scene.walking('v' + i, v.x, v.y, time) : false;
    things.push({ y: v.y * S + S - 1, draw: () => figure(p, v.species, v.x, v.y, false, frameAt(time, { walking, phase: i + 7 })) });
  });
  const k = scene.keeper;
  const side = k.facing === 'left' || k.facing === 'right';
  things.push({ y: k.y * S + S - 0.5, draw: () => figure(p, 'keeper:' + (side ? 'right' : k.facing), k.x, k.y, k.facing === 'left', frameAt(time, { walking: k.walking })) });
  things.sort((a, b) => a.y - b.y).forEach((thing) => thing.draw());

  layer.present(g);
  // your lantern goes with you, so you are always easy to find
  lights.push([k.x * S + S / 2 + (k.facing === 'left' ? -4 : 4), k.y * S + S / 2, 260, '255, 210, 150', 0.95]);
  lighting(g, NIGHT, lights.map(([x, y, radius, colour, strength]) => ({ x: x * PX - cam.x, y: y * PX - cam.y, radius, colour, strength })));

  // fireflies drifting over the lawns
  const still = reducedMotion();
  g.save();
  g.translate(-cam.x, -cam.y);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 30; i++) {
    const t0 = still ? 0 : time / 1000;
    const x = WORLD.left + hash(i, 5) * (WORLD.right - WORLD.left) + Math.sin(t0 * 0.5 + i) * 20;
    const y = WORLD.top + hash(i, 6) * (WORLD.bottom - WORLD.top) + Math.cos(t0 * 0.4 + i * 2) * 14;
    const on = still ? 0.6 : Math.max(0, Math.sin(t0 * 1.6 + i * 2.3));
    if (on < 0.1) continue;
    box(g, `rgba(230, 245, 160, ${on})`, Math.round(x / PX) * PX, Math.round(y / PX) * PX, PX, PX);
  }
  g.globalCompositeOperation = 'source-over';

  // names: each place with a picture of what it is for, just above its roof
  for (const c of TOWN.counters) {
    const x = (c.x + c.w / 2) * TW, y = (tops[c.id] ?? 0) * PX - 6;
    g.font = FONT;
    const half = g.measureText(t(c.labelKey)).width / 2;
    box(g, 'rgba(12, 11, 22, 0.8)', x - half - 34, y - 19, half * 2 + 46, 26);
    drawArt(g, ICONS[c.sign], x - half - 15, y - 6, 2);
    label(g, t(c.labelKey), x + 8, y);
  }
  for (const n of TOWN.npcs) { const f = footOf(n.x, n.y); label(g, pick(CAST[n.id]), f.x, f.y - 60, '#ffd9a0', SMALL); }
  // your companions in warm white; visitors from Farlamp say so, in blue
  for (const v of scene.visitors || []) {
    const f = footOf(v.x, v.y);
    const away = v.kind === 'visitor';
    label(g, away ? t('town.fromFarlamp', { name: memberLabel(v) }) : memberLabel(v), f.x, f.y - 60, away ? '#a9c4ff' : '#f4ecd8', SMALL);
  }
  g.restore();
  return cam;
}
