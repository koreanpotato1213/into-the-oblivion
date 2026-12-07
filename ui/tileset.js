// The three tilesets, drawn in code. Small details come from a fixed hash of the tile position,
// so a floor looks the same every frame and no game dice are used.

const hash = (x, y, salt = 0) => {
  let h = (x * 374761393 + y * 668265263 + salt * 982451653) | 0;
  h = (h ^ (h >>> 13)) * 1274126177 | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const SETS = {
  // Blackwater Undercroft: wet brick walls, flagstones, grates and shallow water
  brick: {
    floor(g, P, px, py, T, x, y, now) {
      g.fillStyle = P.floor; g.fillRect(px, py, T, T);
      g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 1; g.strokeRect(px + 0.5, py + 0.5, T - 1, T - 1);
      const r = hash(x, y);
      if (r < 0.12) {                          // shallow water
        g.fillStyle = 'rgba(125, 242, 208, 0.10)'; g.fillRect(px + 3, py + 3, T - 6, T - 6);
        const s = Math.sin(now / 520 + x * 1.3 + y);       // the water shimmers
        g.fillStyle = `rgba(125, 242, 208, ${0.22 + 0.12 * s})`;
        g.fillRect(px + 9 + s * 3, py + 17, 15, 3); g.fillRect(px + 24 - s * 3, py + 30, 12, 3);
      } else if (r > 0.965) {                  // grate
        g.fillStyle = '#05090b'; for (let i = 0; i < 4; i++) g.fillRect(px + 9 + i * 9, py + 9, 4, 30);
      }
    },
    wall(g, P, px, py, T, x, y, now) {
      g.fillStyle = P.wall; g.fillRect(px, py, T, T);
      g.fillStyle = P.back;
      for (let row = 0; row < 3; row++) {
        g.fillRect(px, py + row * 16 + 14, T, 2);
        g.fillRect(px + ((row % 2) ? 12 : 33), py + row * 16, 2, 14);
      }
      if (hash(x, y, 1) < 0.18) {
        const dx = px + 6 + Math.floor(hash(x, y, 2) * 33);
        g.fillStyle = 'rgba(125, 242, 208, 0.35)'; g.fillRect(dx, py + 15, 3, 15);
        const fall = ((now / 1000) * 0.7 + hash(x, y, 3)) % 1;   // a drop runs down the wet streak
        g.fillStyle = 'rgba(200, 255, 240, 0.8)'; g.fillRect(dx, py + 15 + fall * 28, 3, 4);
      }
    }
  },
  // The Mutterstacks: plank floors, tall shelves of books, loose pages
  plank: {
    floor(g, P, px, py, T, x, y) {
      g.fillStyle = P.floor; g.fillRect(px, py, T, T);
      g.fillStyle = 'rgba(0,0,0,0.30)';
      for (let i = 0; i < 4; i++) g.fillRect(px, py + i * 12, T, 1);
      g.fillRect(px + Math.floor(hash(x, y) * 42), py + 12, 1, 12);
      if (hash(x, y, 3) < 0.07) {              // a loose page
        g.save(); g.translate(px + 24, py + 24); g.rotate((hash(x, y, 4) - 0.5) * 1.4);
        g.fillStyle = 'rgba(229, 207, 154, 0.45)'; g.fillRect(-8, -11, 16, 22);
        g.fillStyle = 'rgba(43, 29, 20, 0.5)'; for (let i = 0; i < 4; i++) g.fillRect(-5, -7 + i * 5, 10, 1);
        g.restore();
      }
    },
    wall(g, P, px, py, T, x, y) {
      g.fillStyle = '#2a1b10'; g.fillRect(px, py, T, T);
      const colours = [P.wall, '#7a3d2e', '#4d6355', P.accent, '#5a4a72'];
      for (let shelf = 0; shelf < 2; shelf++) {
        let bx = 2;
        for (let i = 0; bx < T - 5; i++) {
          const w = 4 + Math.floor(hash(x * 7 + i, y, shelf) * 5), h = 13 + Math.floor(hash(x, y * 7 + i, shelf + 5) * 7);
          g.fillStyle = colours[Math.floor(hash(x + i, y + shelf, 9) * colours.length)];
          g.globalAlpha = 0.75; g.fillRect(px + bx, py + shelf * 24 + 21 - h, Math.min(w, T - bx - 2), h); g.globalAlpha = 1;
          bx += w + 1;
        }
        g.fillStyle = P.wall; g.fillRect(px, py + shelf * 24 + 21, T, 3);
      }
    }
  },
  // Gloaming Carnival: cracked paving, striped tent walls, bunting
  tent: {
    floor(g, P, px, py, T, x, y) {
      g.fillStyle = P.floor; g.fillRect(px, py, T, T);
      if ((x + y) % 2) { g.fillStyle = 'rgba(255,255,255,0.03)'; g.fillRect(px, py, T, T); }
      if (hash(x, y) < 0.16) {                 // a crack
        g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 2; g.beginPath();
        g.moveTo(px + 6, py + 8 + hash(x, y, 1) * 20); g.lineTo(px + 22, py + 24); g.lineTo(px + 30 + hash(x, y, 2) * 12, py + 42); g.stroke();
      } else if (hash(x, y, 5) < 0.04) { g.fillStyle = P.accent; g.globalAlpha = 0.5; g.beginPath(); g.arc(px + 24, py + 24, 3, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
    },
    wall(g, P, px, py, T, x, y) {
      for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#d8c7a8' : P.wall; g.globalAlpha = 0.72; g.fillRect(px + i * 12, py, 12, T); }
      g.globalAlpha = 1;
      g.fillStyle = P.back; g.fillRect(px, py + T - 5, T, 5);
      if (hash(x, y, 7) < 0.3) { g.fillStyle = P.accent; g.beginPath(); g.moveTo(px + 6, py + 3); g.lineTo(px + 18, py + 3); g.lineTo(px + 12, py + 15); g.closePath(); g.fill(); }
    }
  }
};

// now: the animation clock in ms (0 holds everything still)
export function drawTile(g, dungeon, isWall, x, y, T, now = 0) {
  const set = SETS[dungeon.tileset];
  (isWall ? set.wall : set.floor)(g, dungeon.palette, x * T, y * T, T, x, y, now);
}
// Solid stone: unexplored ground, rock between rooms and the space past the map's edge all look
// alike, so nothing about the layout is given away.
export function drawRock(g, dungeon, x, y, T) {
  const P = dungeon.palette, px = x * T, py = y * T;
  g.fillStyle = P.back; g.fillRect(px, py, T, T);
  // rough stone blocks in the place's wall colour, so the dark still has texture
  g.globalAlpha = 0.22;
  g.fillStyle = P.wall;
  const shift = (y % 2) * 12;
  for (let row = 0; row < 2; row++) for (let i = -1; i < 2; i++) g.fillRect(px + i * 24 + shift + row * 12 + 1, py + row * 24 + 1, 22, 22);
  g.globalAlpha = 1;
  g.fillStyle = 'rgba(0, 0, 0, 0.25)';
  for (let row = 0; row < 2; row++) g.fillRect(px, py + row * 24 + 22, T, 2);
}

// Depth: a wall with open floor below it shows a lit front face; other walls show a darker top.
// Floor tiles get a soft shadow along any wall beside them.
export function drawDepth(g, isWall, x, y, T, wallAt) {
  const px = x * T, py = y * T;
  if (isWall) {
    if (!wallAt(x, y + 1)) {
      g.fillStyle = 'rgba(255, 240, 210, 0.10)'; g.fillRect(px, py + T * 0.35, T, T * 0.65);
      g.fillStyle = 'rgba(0, 0, 0, 0.35)'; g.fillRect(px, py, T, T * 0.35);
      g.fillStyle = 'rgba(255, 255, 255, 0.18)'; g.fillRect(px, py + T * 0.35, T, 2);
    } else { g.fillStyle = 'rgba(0, 0, 0, 0.38)'; g.fillRect(px, py, T, T); }
    return;
  }
  const edge = (cond, x0, y0, x1, y1, rx, ry, rw, rh) => {
    if (!cond) return;
    const s = g.createLinearGradient(x0, y0, x1, y1);
    s.addColorStop(0, 'rgba(0, 0, 0, 0.42)'); s.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = s; g.fillRect(rx, ry, rw, rh);
  };
  edge(wallAt(x, y - 1), 0, py, 0, py + 16, px, py, T, 16);
  edge(wallAt(x - 1, y), px, 0, px + 10, 0, px, py, 10, T);
  edge(wallAt(x + 1, y), px + T, 0, px + T - 10, 0, px + T - 10, py, 10, T);
}

// Small lights that belong to each place: glowing moss by the water, candles among the books,
// strings of bulbs on the tents. Returns the glow (x, y, colour) or null, drawn on top afterwards.
export function drawDecor(g, dungeon, isWall, x, y, T, wallAt, now = 0) {
  const px = x * T, py = y * T, r = hash(x, y, 40);
  const set = dungeon.tileset;
  if (set === 'brick' && !isWall && r < 0.06 && wallAt(x, y - 1)) {
    g.fillStyle = '#7df2d0';
    for (let i = 0; i < 4; i++) g.fillRect(px + 8 + i * 9, py + 4 + (i % 2) * 4, 4, 4);
    return { x: px + T / 2, y: py + 8, colour: '125, 242, 208', strength: 0.22 + 0.1 * Math.sin(now / 900 + x) };
  }
  if (set === 'plank' && isWall && r < 0.1 && !wallAt(x, y + 1)) {
    const f = Math.sin(now / 90 + x * 3) + Math.sin(now / 37 + y);   // the flame flickers
    g.fillStyle = '#efe4c8'; g.fillRect(px + 20, py + 26, 8, 12);
    g.fillStyle = '#ffcf6e'; g.fillRect(px + 22, py + 19 - f, 4, 7 + f);
    g.fillStyle = '#fff4d0'; g.fillRect(px + 23, py + 22, 2, 3);
    return { x: px + 24, y: py + 22, colour: '255, 190, 100', strength: 0.26 + 0.05 * f };
  }
  if (set === 'tent' && isWall && !wallAt(x, y + 1)) {
    const bulbs = ['#ff7a8a', '#ffd76a', '#8fe0a8', '#8ab8ff'];
    g.strokeStyle = 'rgba(30, 20, 30, 0.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(px, py + 18); g.quadraticCurveTo(px + T / 2, py + 26, px + T, py + 18); g.stroke();
    const step = Math.floor(now / 320);
    for (let i = 0; i < 3; i++) {
      const lit = (step + x * 3 + i) % 4 !== 0;           // the bulbs chase along the string
      g.globalAlpha = lit ? 1 : 0.3;
      g.fillStyle = bulbs[(x + i) % 4]; g.fillRect(px + 8 + i * 14, py + 20 + (i === 1 ? 3 : 0), 4, 4);
    }
    g.globalAlpha = 1;
    return r < 0.35 ? { x: px + T / 2, y: py + 22, colour: '255, 170, 140', strength: 0.2 + 0.08 * Math.sin(now / 320 + x) } : null;
  }
  return null;
}

export function drawGlow(g, light, radius = 70) {
  const s = g.createRadialGradient(light.x, light.y, 2, light.x, light.y, radius);
  s.addColorStop(0, `rgba(${light.colour}, ${light.strength === undefined ? 0.28 : light.strength})`); s.addColorStop(1, `rgba(${light.colour}, 0)`);
  g.fillStyle = s; g.fillRect(light.x - radius, light.y - radius, radius * 2, radius * 2);
}
