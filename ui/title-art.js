// The title picture: Waylight Square on its cliff at night, the lamp tower burning, Farlamp's light far
// across the dark, and the Oblivion below, where forgotten things slowly sink. Your Keeper stands at the
// edge with a lantern, by glowing flowers. Drawn small and shown x3 with no smoothing, the same chunky
// pixel as the world (D-132); glows are soft on top. Motion is time-based.

import { Rng } from '../core/rng.js';
import { BALANCE } from '../data/balance.js';
import { LOGO_FONT, LOGO_LINES } from '../data/logo-font.js';
import { reducedMotion } from './feedback.js';
import { drawSprite, frameAt } from './sprite.js';

const { width: W, height: H, motes: MOTES, sinking: SINKING } = BALANCE.titleArt;
const HORIZON = 119;              // where the far hills meet the sky
const EDGE = 143;                 // the cliff top the town stands on

// Small things the Oblivion is taking ('#' = filled), drawn as dim silhouettes.
const LOST = [
  ['.#.', '#.#', '.#.', '.#.', '.##'],                                        // a key
  ['###', '#.#', '###'],                                                      // a picture frame
  ['####', '####', '####'],                                                   // a letter
  ['.#.', '###', '#.#'],                                                      // a little doll
  ['###', '.#.']                                                              // a teacup
];
// glowing flowers on the cliff tops (x, ground y, colour)
const BLOOMS = [[18, 179, '125, 242, 208'], [40, 181, '160, 200, 255'], [86, 182, '125, 242, 208'], [232, 143, '160, 200, 255'], [262, 143, '125, 242, 208'], [306, 143, '255, 200, 120']];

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
  glow(b, 297, 23, 40, '170, 160, 230', 0.16);
  for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) {
    if (x * x + y * y > 100) continue;
    if ((x + 4) ** 2 + (y - 3) ** 2 > 87) rect(b, x + y < -5 ? '#f4eedc' : '#d8d0e8', 297 + x, 23 + y, 1, 1);   // a crescent
  }
  // far hills, two layers
  for (let x = 0; x < W; x++) {
    const far = HORIZON - 7 - Math.round(5 * Math.sin(x / 27) + 3 * Math.sin(x / 9 + 2));
    rect(b, '#1c1533', x, far, 1, HORIZON - far + 27);
    const near = HORIZON - Math.round(3 * Math.sin(x / 15 + 1) + 2 * Math.sin(x / 6));
    rect(b, '#140f26', x, near, 1, 40);
  }
  // the Oblivion fills everything below the hills: dark violet, deeper further down
  const ABYSS = ['#130b22', '#160c28', '#1a0d2f', '#1f0f37', '#24113f', '#2a1347'];
  ABYSS.forEach((col, i) => rect(b, col, 0, EDGE + Math.floor(i * (H - EDGE) / ABYSS.length), W, Math.ceil((H - EDGE) / ABYSS.length) + 1));
  // the town on its cliff (left and right of the middle, where the menu sits)
  const town = (x0, x1, base) => {
    for (let x = x0; x < x1;) {
      const w = rng.int(10, 17), h = rng.int(11, 23), roof = Math.floor(w / 2);
      rect(b, '#0d0a19', x, base - h, w, h + 3);
      for (let i = 0; i < roof; i++) rect(b, '#0d0a19', x + i, base - h - 1 - i, w - 2 * i, 1);         // gable
      if (rng.next() < 0.5) rect(b, '#0d0a19', x + w - 4, base - h - roof + 1, 2, roof);             // chimney
      for (let k = 0; k < 2; k++) if (rng.next() < 0.7) {
        const wx = x + 2 + rng.int(0, w - 6), wy = base - h + 3 + rng.int(0, h - 8);
        rect(b, '#ffbf5c', wx, wy, 2, 3); rect(b, '#ffe2a0', wx, wy, 1, 1);
      }
      x += w + rng.int(-1, 1);
    }
  };
  town(0, 100, EDGE);
  town(217, W, EDGE);
  // the cliffs: the ground ends on both sides and drops away into the Oblivion between them
  for (let y = EDGE; y < H; y++) {
    const t = (y - EDGE) / (H - EDGE);
    const left = Math.round(112 - 23 * Math.sqrt(t) + 2 * Math.sin(y / 4));
    const right = Math.round(208 + 20 * Math.sqrt(t) + 2 * Math.sin(y / 4 + 2));
    rect(b, '#0a0815', 0, y, left, 1);
    rect(b, '#0a0815', right, y, W - right, 1);
    rect(b, '#2a2046', left - 1, y, 1, 1);               // the rock's edge catches the violet light
    rect(b, '#2a2046', right, y, 1, 1);
  }
  // your cliff: a near ledge at the lower left, where the Keeper stands
  for (let x = 0; x < 100; x++) {
    const top = 179 + Math.round(2 * Math.sin(x / 7)) + (x > 80 ? (x - 80) : 0);
    rect(b, '#0c0a16', x, top, 1, H - top);
    rect(b, '#2a2140', x, top, 1, 1);
    if (x % 5 === 2) { rect(b, '#1c3326', x, top - 1, 1, 1); rect(b, '#1c3326', x + 1, top - 2, 1, 2); }   // grass
  }
  return c;
}

// The logo: the pixel letters with a dark outline, a warm gradient and a shine on top.
function paintLogo() {
  const c = document.createElement('canvas');
  c.width = W; c.height = 74;
  const b = c.getContext('2d');
  const line = (text, scale, y, top, mid, low) => {
    const advance = 6 * scale;
    const x0 = Math.round(W / 2 - (text.length * advance - scale) / 2);
    const each = (fn) => [...text].forEach((ch, i) => (LOGO_FONT[ch] || LOGO_FONT[' ']).forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx++) if (row[rx] === '#') fn(x0 + i * advance + rx * scale, y + ry * scale, ry);
    }));
    each((x, yy) => rect(b, '#05030c', x - 1, yy - 1, scale + 2, scale + 3));            // outline and drop
    each((x, yy, ry) => {
      for (let k = 0; k < scale; k++) {
        const t = (ry * scale + k) / (7 * scale);
        rect(b, t < 0.3 ? top : t < 0.7 ? mid : low, x, yy + k, scale, 1);
      }
      if (ry === 0) rect(b, '#fffbe8', x, yy, scale, 1);
    });
  };
  line(LOGO_LINES[0], 2, 7, '#f4eedc', '#d8cdb5', '#a89a80');
  line(LOGO_LINES[1], 5, 26, '#ffe7a8', '#ffc65c', '#e0853a');
  return c;
}

export function createTitleArt() {
  const buffer = document.createElement('canvas');
  buffer.width = W; buffer.height = H;
  const b = buffer.getContext('2d');
  const rng = new Rng('title-art');
  const backdrop = paintBackdrop(rng);
  const logo = paintLogo();
  const stars = Array.from({ length: 70 }, () => ({ x: rng.int(0, W - 1), y: rng.int(0, HORIZON - 20), p: rng.next() * 6.28, big: rng.next() < 0.1 }));
  const motes = Array.from({ length: MOTES }, () => ({ x: rng.int(100, 220), y: rng.next() * H, v: 2 + rng.next() * 4, p: rng.next() * 6.28 }));
  const flies = Array.from({ length: 12 }, () => ({ x: rng.int(0, W), y: rng.int(127, 200), p: rng.next() * 6.28 }));
  const lost = Array.from({ length: SINKING }, (_, i) => ({ shape: LOST[i % LOST.length], x: rng.int(119, 200), p: rng.next(), v: 3 + rng.next() * 2, sway: rng.next() * 6.28 }));
  const add = (fn) => { b.globalCompositeOperation = 'lighter'; fn(); b.globalCompositeOperation = 'source-over'; };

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
      glow(b, 112, HORIZON - 3, 10, '255, 200, 120', 0.25 + 0.15 * far);
      rect(b, '#ffe2a0', 111, HORIZON - 3, 1, 1);

      // the Oblivion: slow swirling bands of violet in the gap between the cliffs
      for (let y = EDGE - 6; y < H; y += 2) {
        const depth = (y - EDGE) / (H - EDGE);
        for (let x = 100; x < 220; x += 2) {
          const v = Math.sin(x / 13 + s * 0.6 + y / 9) + Math.sin(y / 6 - s * 0.9 + x / 21);
          if (v > 1.1 - depth) rect(b, depth > 0.6 ? '#3a1d58' : '#2a1645', x, y, 2, 2);
        }
      }
      add(() => glow(b, 160, H + 20, 100, '120, 60, 190', 0.35 + 0.06 * Math.sin(s * 0.7)));
      // forgotten things sinking out of sight
      for (const o of lost) {
        const t = (o.p + s * o.v / 110) % 1;
        const y = EDGE - 4 + t * 80, x = o.x + Math.sin(s * 0.8 + o.sway) * 4;
        b.globalAlpha = Math.max(0, 0.75 - t * 0.8);
        o.shape.forEach((row, ry) => { for (let rx = 0; rx < row.length; rx++) if (row[rx] === '#') rect(b, '#b8a8d8', x + rx, y + ry, 1, 1); });
        b.globalAlpha = 1;
      }
      // motes of memory rising from below
      for (const m of motes) {
        const y = ((m.y - s * m.v) % H + H) % H;
        if (y < EDGE - 27) continue;
        rect(b, Math.sin(s * 2 + m.p) > 0 ? '#d6b8ff' : '#7a5aa8', m.x + Math.sin(s * 0.7 + m.p) * 2, y, 1, 1);
      }

      // the lamp tower: Waylight's great lamp, at the right
      const tx = 251;
      rect(b, '#0b0916', tx - 5, 80, 10, EDGE - 80);
      rect(b, '#0b0916', tx - 7, 75, 14, 5);
      rect(b, '#0b0916', tx - 4, 64, 8, 3);
      for (let i = 0; i < 4; i++) rect(b, '#0b0916', tx - 4 + i, 60 - i, 8 - 2 * i, 1);   // its cap
      const flame = 0.75 + 0.25 * Math.sin(s * 3.1) * Math.sin(s * 7.7);
      add(() => glow(b, tx, 71, 42, '255, 190, 100', 0.32 * flame));
      rect(b, '#ffc65c', tx - 3, 67, 6, 8);
      rect(b, flame > 0.85 ? '#fff1c8' : '#ffe2a0', tx - 1, 68, 2, 5);
      // lit windows twinkle on the tower
      for (const wy of [89, 107, 124]) rect(b, Math.sin(s + wy) > -0.3 ? '#e8a54a' : '#7a5a30', tx - 1, wy, 1, 3);

      // the square's lamps at the very edge of each cliff
      for (const [lx, ph] of [[104, 0], [216, 2]]) {
        const f = 0.8 + 0.2 * Math.sin(s * 4 + ph) * Math.sin(s * 9.1 + ph);
        rect(b, '#0b0916', lx, EDGE - 15, 1, 15);
        rect(b, '#0b0916', lx - 1, EDGE - 18, 4, 4);
        rect(b, f > 0.9 ? '#fff1c8' : '#ffc65c', lx, EDGE - 17, 2, 2);
        add(() => glow(b, lx + 1, EDGE - 16, 20, '255, 190, 100', 0.28 * f));
      }
      // glowing flowers on the cliff tops
      BLOOMS.forEach(([x, y, rgb], i) => {
        const pulse = 0.7 + 0.3 * Math.sin(s * 1.5 + i * 1.3);
        rect(b, '#1c3326', x, y - 3, 1, 3);
        rect(b, `rgb(${rgb})`, x - 1, y - 4, 3, 1); rect(b, '#ffffff', x, y - 4, 1, 1);
        add(() => glow(b, x, y - 4, 12, rgb, 0.35 * pulse));
      });

      // your Keeper at the edge, looking down into the Oblivion
      const kx = 64, ky = 179;
      add(() => glow(b, kx + 6, ky - 8, 34, '255, 198, 92', 0.32 + 0.05 * Math.sin(s * 4)));
      drawSprite(b, 'keeper:up', kx - 10, ky - 19, 1, false, frameAt(time));

      // fireflies along the cliffs
      for (const f of flies) {
        const x = f.x + Math.sin(s * 0.5 + f.p) * 11, y = f.y + Math.sin(s * 0.8 + f.p * 2) * 4;
        const on = 0.5 + 0.5 * Math.sin(s * 2.2 + f.p * 4);
        if (on < 0.25) continue;
        add(() => glow(b, x, y, 4, '230, 240, 150', 0.4 * on));
        rect(b, '#f4f8c8', x, y, 1, 1);
      }

      if (showLogo) {
        add(() => glow(b, W / 2, 44, 100, '255, 170, 80', 0.10 + 0.03 * Math.sin(s * 1.2)));
        b.drawImage(logo, 0, Math.round(Math.sin(s * 0.8)));
      }
      g.imageSmoothingEnabled = false;
      g.drawImage(buffer, 0, 0, W * 3, H * 3);
    }
  };
}
