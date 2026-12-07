// The title picture: Waylight Square on its cliff at night, the lamp tower burning, Farlamp's light far
// across the dark, and the Oblivion below, where forgotten things slowly sink. Your Keeper stands at the
// edge with a lantern. Drawn at half resolution and scaled x2 with no smoothing; motion is time-based.

import { Rng } from '../core/rng.js';
import { BALANCE } from '../data/balance.js';
import { LOGO_FONT, LOGO_LINES } from '../data/logo-font.js';
import { reducedMotion } from './feedback.js';
import { drawSprite, frameAt } from './sprite.js';

const { width: W, height: H, motes: MOTES, sinking: SINKING } = BALANCE.titleArt;
const HORIZON = 178;              // where the far hills meet the sky
const EDGE = 214;                 // the cliff top the town stands on

// Small things the Oblivion is taking ('#' = filled), drawn as dim silhouettes.
const LOST = [
  ['.##.', '#..#', '.##.', '..#.', '..##', '..#.', '..##'],                  // a key
  ['####', '#..#', '#..#', '####'],                                           // a picture frame
  ['#####', '#####', '#####', '#####'],                                       // a letter
  ['.#.', '###', '.#.', '###', '#.#'],                                        // a little doll
  ['.###.', '#####', '.###.', '..#..']                                        // a teacup
];

const rect = (b, c, x, y, w, h) => { b.fillStyle = c; b.fillRect(Math.round(x), Math.round(y), w, h); };

function glow(b, x, y, r, rgb, a) {
  const g = b.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${a})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  b.fillStyle = g;
  b.fillRect(x - r, y - r, r * 2, r * 2);
}

// ---------------------------------------------------------------- the still parts, drawn once
function paintBackdrop(rng) {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const b = c.getContext('2d');
  // sky, in bands so it stays pixel-like
  const SKY = ['#06050d', '#090713', '#0c0a1a', '#100c22', '#150f2b', '#1b1334', '#22173d', '#2b1c46', '#35214e'];
  SKY.forEach((col, i) => rect(b, col, 0, Math.floor(i * HORIZON / SKY.length), W, Math.ceil(HORIZON / SKY.length) + 1));
  // the moon, veiled
  glow(b, 446, 34, 60, '170, 160, 230', 0.16);
  for (let y = -15; y <= 15; y++) for (let x = -15; x <= 15; x++) {
    if (x * x + y * y > 225) continue;
    const lit = (x + 6) ** 2 + (y - 4) ** 2 > 196;         // a crescent
    if (lit) rect(b, x + y < -8 ? '#f4eedc' : '#d8d0e8', 446 + x, 34 + y, 1, 1);
  }
  // far hills, two layers
  for (let x = 0; x < W; x++) {
    const far = HORIZON - 10 - Math.round(8 * Math.sin(x / 41) + 5 * Math.sin(x / 13 + 2));
    rect(b, '#1c1533', x, far, 1, HORIZON - far + 40);
    const near = HORIZON - Math.round(4 * Math.sin(x / 23 + 1) + 3 * Math.sin(x / 9));
    rect(b, '#140f26', x, near, 1, 60);
  }
  // the Oblivion fills everything below the hills: dark violet, deeper further down
  const ABYSS = ['#130b22', '#160c28', '#1a0d2f', '#1f0f37', '#24113f', '#2a1347'];
  ABYSS.forEach((col, i) => rect(b, col, 0, EDGE + Math.floor(i * (H - EDGE) / ABYSS.length), W, Math.ceil((H - EDGE) / ABYSS.length) + 1));
  // the town on its cliff (left and right of the middle, where the menu sits)
  const town = (x0, x1, base) => {
    for (let x = x0; x < x1;) {
      const w = rng.int(14, 26), h = rng.int(16, 34), roof = Math.floor(w / 2);
      rect(b, '#0d0a19', x, base - h, w, h + 4);
      for (let i = 0; i < roof; i++) rect(b, '#0d0a19', x + i, base - h - 1 - i, w - 2 * i, 1);         // gable
      if (rng.next() < 0.5) rect(b, '#0d0a19', x + w - 6, base - h - roof + 2, 3, roof);             // chimney
      for (let k = 0; k < 2; k++) if (rng.next() < 0.7) {
        const wx = x + 3 + rng.int(0, w - 9), wy = base - h + 4 + rng.int(0, h - 12);
        rect(b, '#ffbf5c', wx, wy, 3, 4); rect(b, '#ffe2a0', wx, wy, 1, 1);
      }
      x += w + rng.int(-2, 2);
    }
  };
  town(0, 150, EDGE);
  town(326, W, EDGE);
  // the cliffs: the ground ends on both sides and drops away into the Oblivion between them
  for (let y = EDGE; y < H; y++) {
    const t = (y - EDGE) / (H - EDGE);
    const left = Math.round(168 - 34 * Math.sqrt(t) + 3 * Math.sin(y / 5));
    const right = Math.round(312 + 30 * Math.sqrt(t) + 3 * Math.sin(y / 6 + 2));
    rect(b, '#0a0815', 0, y, left, 1);
    rect(b, '#0a0815', right, y, W - right, 1);
    rect(b, '#2a2046', left - 1, y, 1, 1);               // the rock's edge catches the violet light
    rect(b, '#2a2046', right, y, 1, 1);
  }
  // your cliff: a near ledge at the lower left, where the Keeper stands
  for (let x = 0; x < 150; x++) {
    const top = 268 + Math.round(3 * Math.sin(x / 11)) + (x > 120 ? (x - 120) : 0);
    rect(b, '#0c0a16', x, top, 1, H - top);
    rect(b, '#2a2140', x, top, 1, 1);
    if (x % 7 === 2) { rect(b, '#1c3326', x, top - 2, 1, 2); rect(b, '#1c3326', x + 2, top - 3, 1, 3); }   // grass
  }
  return c;
}

// The logo: the pixel letters with a dark outline, a warm gradient and a shine on top.
function paintLogo() {
  const c = document.createElement('canvas');
  c.width = W; c.height = 110;
  const b = c.getContext('2d');
  const line = (text, scale, y, top, mid, low) => {
    const advance = 6 * scale;
    const x0 = Math.round(W / 2 - (text.length * advance - scale) / 2);
    const each = (fn) => [...text].forEach((ch, i) => (LOGO_FONT[ch] || LOGO_FONT[' ']).forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx++) if (row[rx] === '#') fn(x0 + i * advance + rx * scale, y + ry * scale, ry);
    }));
    each((x, yy) => rect(b, '#05030c', x - 2, yy - 2, scale + 4, scale + 5));            // outline and drop
    each((x, yy, ry) => {
      for (let k = 0; k < scale; k++) {
        const t = (ry * scale + k) / (7 * scale);
        rect(b, t < 0.3 ? top : t < 0.7 ? mid : low, x, yy + k, scale, 1);
      }
      if (ry === 0) rect(b, '#fffbe8', x, yy, scale, 1);
    });
  };
  line(LOGO_LINES[0], 3, 10, '#f4eedc', '#d8cdb5', '#a89a80');
  line(LOGO_LINES[1], 7, 40, '#ffe7a8', '#ffc65c', '#e0853a');
  return c;
}

export function createTitleArt() {
  const buffer = document.createElement('canvas');
  buffer.width = W; buffer.height = H;
  const b = buffer.getContext('2d');
  const rng = new Rng('title-art');
  const backdrop = paintBackdrop(rng);
  const logo = paintLogo();
  const stars = Array.from({ length: 90 }, () => ({ x: rng.int(0, W - 1), y: rng.int(0, HORIZON - 30), p: rng.next() * 6.28, big: rng.next() < 0.12 }));
  const motes = Array.from({ length: MOTES }, () => ({ x: rng.int(150, 330), y: rng.next() * H, v: 3 + rng.next() * 6, p: rng.next() * 6.28 }));
  const flies = Array.from({ length: 14 }, () => ({ x: rng.int(0, W), y: rng.int(190, 300), p: rng.next() * 6.28 }));
  const lost = Array.from({ length: SINKING }, (_, i) => ({ shape: LOST[i % LOST.length], x: rng.int(178, 300), p: rng.next(), v: 4 + rng.next() * 3, sway: rng.next() * 6.28 }));

  return {
    // showLogo: the title screen shows it; the name and starter screens keep just the picture.
    draw(g, time, showLogo = true) {
      const s = reducedMotion() ? 0 : time / 1000;
      b.drawImage(backdrop, 0, 0);
      for (const st of stars) {
        const on = Math.sin(s * 1.3 + st.p * 3) > 0.4;
        rect(b, on ? '#e6e8ff' : '#6a6c9a', st.x, st.y, 1, 1);
        if (st.big && on) { rect(b, '#9a9cd0', st.x - 1, st.y, 3, 1); rect(b, '#9a9cd0', st.x, st.y - 1, 1, 3); rect(b, '#ffffff', st.x, st.y, 1, 1); }
      }
      // Farlamp: one warm light far across the dark
      const far = 0.5 + 0.5 * Math.sin(s * 0.9);
      glow(b, 168, HORIZON - 4, 14, '255, 200, 120', 0.25 + 0.15 * far);
      rect(b, '#ffe2a0', 167, HORIZON - 5, 2, 2);

      // the Oblivion: slow swirling bands of violet in the gap between the cliffs
      for (let y = EDGE - 10; y < H; y += 2) {
        const depth = (y - EDGE) / (H - EDGE);
        for (let x = 150; x < 330; x += 2) {
          const v = Math.sin(x / 19 + s * 0.6 + y / 13) + Math.sin(y / 9 - s * 0.9 + x / 31);
          if (v > 1.1 - depth) rect(b, depth > 0.6 ? '#3a1d58' : '#2a1645', x, y, 2, 2);
        }
      }
      glow(b, 240, H + 30, 150, '120, 60, 190', 0.35 + 0.06 * Math.sin(s * 0.7));
      // forgotten things sinking out of sight
      for (const o of lost) {
        const t = (o.p + s * o.v / 160) % 1;
        const y = EDGE - 6 + t * 120, x = o.x + Math.sin(s * 0.8 + o.sway) * 6;
        b.globalAlpha = Math.max(0, 0.75 - t * 0.8);
        o.shape.forEach((row, ry) => { for (let rx = 0; rx < row.length; rx++) if (row[rx] === '#') rect(b, '#b8a8d8', x + rx, y + ry, 1, 1); });
        b.globalAlpha = 1;
      }
      // motes of memory rising from below
      for (const m of motes) {
        const y = ((m.y - s * m.v) % H + H) % H;
        if (y < EDGE - 40) continue;
        rect(b, Math.sin(s * 2 + m.p) > 0 ? '#d6b8ff' : '#7a5aa8', m.x + Math.sin(s * 0.7 + m.p) * 3, y, 1, 1);
      }

      // the lamp tower: Waylight's great lamp, at the right
      const tx = 376;
      rect(b, '#0b0916', tx - 7, 120, 14, EDGE - 120);
      rect(b, '#0b0916', tx - 10, 112, 20, 8);
      rect(b, '#0b0916', tx - 6, 96, 12, 4);
      for (let i = 0; i < 6; i++) rect(b, '#0b0916', tx - 6 + i, 90 - i, 12 - 2 * i, 1);   // its cap
      const flame = 0.75 + 0.25 * Math.sin(s * 3.1) * Math.sin(s * 7.7);
      b.globalCompositeOperation = 'lighter';
      glow(b, tx, 106, 60, '255, 190, 100', 0.28 * flame);
      b.globalCompositeOperation = 'source-over';
      rect(b, '#ffc65c', tx - 5, 100, 10, 12);
      rect(b, flame > 0.85 ? '#fff1c8' : '#ffe2a0', tx - 2, 102, 4, 7);
      rect(b, '#0b0916', tx - 1, 100, 2, 12);
      // lit windows twinkle on the tower
      for (const wy of [134, 160, 186]) rect(b, Math.sin(s + wy) > -0.3 ? '#e8a54a' : '#7a5a30', tx - 1, wy, 2, 4);

      // the square's lamps at the very edge of each cliff
      for (const [lx, ph] of [[156, 0], [324, 2]]) {
        const f = 0.8 + 0.2 * Math.sin(s * 4 + ph) * Math.sin(s * 9.1 + ph);
        rect(b, '#0b0916', lx, EDGE - 22, 2, 22);
        rect(b, '#0b0916', lx - 2, EDGE - 27, 6, 6);
        rect(b, f > 0.9 ? '#fff1c8' : '#ffc65c', lx - 1, EDGE - 26, 4, 4);
        b.globalCompositeOperation = 'lighter';
        glow(b, lx + 1, EDGE - 24, 26, '255, 190, 100', 0.22 * f);
        b.globalCompositeOperation = 'source-over';
      }

      // your Keeper at the edge, looking down into the Oblivion
      const kx = 96, ky = 268;
      b.globalCompositeOperation = 'lighter';
      glow(b, kx + 15, ky - 10, 46, '255, 198, 92', 0.30 + 0.05 * Math.sin(s * 4));
      b.globalCompositeOperation = 'source-over';
      drawSprite(b, 'keeper:up', kx - 24, ky - 46, 1, false, frameAt(time));

      // fireflies along the cliffs
      for (const f of flies) {
        const x = f.x + Math.sin(s * 0.5 + f.p) * 16, y = f.y + Math.sin(s * 0.8 + f.p * 2) * 6;
        const on = 0.5 + 0.5 * Math.sin(s * 2.2 + f.p * 4);
        if (on < 0.25) continue;
        b.globalCompositeOperation = 'lighter';
        glow(b, x, y, 5, '230, 240, 150', 0.35 * on);
        b.globalCompositeOperation = 'source-over';
        rect(b, '#f4f8c8', x, y, 1, 1);
      }

      if (showLogo) {
        b.globalCompositeOperation = 'lighter';
        glow(b, W / 2, 66, 150, '255, 170, 80', 0.10 + 0.03 * Math.sin(s * 1.2));
        b.globalCompositeOperation = 'source-over';
        b.drawImage(logo, 0, Math.round(Math.sin(s * 0.8) * 1.5));
      }
      g.imageSmoothingEnabled = false;
      g.drawImage(buffer, 0, 0, 960, 640);
    }
  };
}
