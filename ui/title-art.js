// Animated pixel background and pixel logo, drawn at low resolution and scaled up with no smoothing.
// All shapes are made in code. Layout is fixed (its own seeded RNG); motion is time-based.

import { Rng } from '../core/rng.js';
import { BALANCE } from '../data/balance.js';
import { LOGO_FONT, LOGO_LINES } from '../data/logo-font.js';
import { reducedMotion } from './feedback.js';

const { width: W, height: H, motes: MOTES, lamps: LAMPS } = BALANCE.titleArt;
const SKY = ['#07060f', '#0a0916', '#0e0c1f', '#131029', '#191535', '#211a3f', '#2b2048'];

function drawLogoLine(g, text, scale, cx, y, color, shade) {
  const advance = 6 * scale;
  let x = Math.round(cx - (text.length * advance - scale) / 2);
  for (const ch of text) {
    const rows = LOGO_FONT[ch] || LOGO_FONT[' '];
    rows.forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx++) {
        if (row[rx] !== '#') continue;
        g.fillStyle = '#05040a';
        g.fillRect(x + rx * scale + 1, y + ry * scale + 2, scale, scale);     // drop shadow
        g.fillStyle = ry >= 4 ? shade : color;
        g.fillRect(x + rx * scale, y + ry * scale, scale, scale);
      }
    });
    x += advance;
  }
}

export function createTitleArt() {
  const buffer = document.createElement('canvas');
  buffer.width = W;
  buffer.height = H;
  const b = buffer.getContext('2d');
  const rng = new Rng('title-art');
  const stars = Array.from({ length: 46 }, () => ({ x: rng.int(0, W - 1), y: rng.int(0, 70), p: rng.next() * 6.28 }));
  const motes = Array.from({ length: MOTES }, () => ({ x: rng.int(0, W - 1), y: rng.next() * H, v: 2 + rng.next() * 5, p: rng.next() * 6.28 }));
  const houses = [];
  for (let x = -4; x < W; ) {
    const w = rng.int(14, 28), hgt = rng.int(14, 34);
    houses.push({ x, w, hgt, roof: rng.int(4, 9) });
    x += w + rng.int(0, 3);
  }
  const lamps = Array.from({ length: LAMPS }, (_, i) => ({ x: Math.round((i + 0.5) * W / LAMPS) + rng.int(-8, 8), p: rng.next() * 6.28 }));

  return {
    // showLogo: the title screen shows it; the name screen keeps just the town.
    draw(g, time, showLogo = true) {
      const s = reducedMotion() ? 0 : time / 1000;
      SKY.forEach((c, i) => { b.fillStyle = c; b.fillRect(0, Math.floor(i * H / SKY.length), W, Math.ceil(H / SKY.length)); });
      for (const st of stars) {
        b.fillStyle = Math.sin(s * 1.4 + st.p) > 0.6 ? '#cfd6ff' : '#5b5f8a';
        b.fillRect(st.x, st.y, 1, 1);
      }
      const ground = 138;
      for (const h of houses) {
        b.fillStyle = '#0c0a16';
        b.fillRect(h.x, ground - h.hgt, h.w, h.hgt);
        for (let i = 0; i < h.roof; i++) b.fillRect(h.x + i, ground - h.hgt - i - 1, Math.max(0, h.w - 2 * i), 1);
        b.fillStyle = '#4a3a2a';
        if (h.w > 18) b.fillRect(h.x + 5, ground - h.hgt + 7, 3, 4);
      }
      b.fillStyle = '#0a0812';
      b.fillRect(0, ground, W, H - ground);
      for (const l of lamps) {
        const flick = 0.75 + 0.25 * Math.sin(s * 3 + l.p) * Math.sin(s * 7.3 + l.p);
        b.fillStyle = `rgba(255, 190, 90, ${0.07 * flick})`;
        for (let r = 14; r > 3; r -= 4) b.fillRect(l.x - r, ground - 14 - r, r * 2, r * 2);
        b.fillStyle = '#2a2236';
        b.fillRect(l.x, ground - 12, 1, 14);
        b.fillStyle = flick > 0.8 ? '#ffd27a' : '#c9893e';
        b.fillRect(l.x - 1, ground - 16, 3, 4);
      }
      for (const m of motes) {
        const y = ((m.y - s * m.v) % H + H) % H;
        const x = m.x + Math.sin(s * 0.7 + m.p) * 3;
        b.fillStyle = Math.sin(s * 2 + m.p) > 0 ? '#ffc65c' : '#7a5a30';
        b.fillRect(Math.round(x), Math.round(y), 1, 1);
      }
      // the Oblivion: slow dark swells along the bottom
      for (let x = 0; x < W; x += 2) {
        const top = 150 + Math.round(Math.sin(x / 17 + s * 0.8) * 3 + Math.sin(x / 7 - s * 1.3) * 1.5);
        b.fillStyle = 'rgba(46, 22, 70, 0.85)';
        b.fillRect(x, top, 2, H - top);
        b.fillStyle = '#6b3a92';
        b.fillRect(x, top, 2, 1);
      }
      if (showLogo) {
        drawLogoLine(b, LOGO_LINES[0], 2, W / 2, 12, '#e9e2d0', '#b8ae96');
        drawLogoLine(b, LOGO_LINES[1], 4, W / 2, 32, '#ffd27a', '#e0953f');
      }
      g.imageSmoothingEnabled = false;
      g.drawImage(buffer, 0, 0, 960, 640);
    }
  };
}