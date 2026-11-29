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
    floor(g, P, px, py, T, x, y) {
      g.fillStyle = P.floor; g.fillRect(px, py, T, T);
      g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 1; g.strokeRect(px + 0.5, py + 0.5, T - 1, T - 1);
      const r = hash(x, y);
      if (r < 0.12) {                          // shallow water
        g.fillStyle = 'rgba(125, 242, 208, 0.10)'; g.fillRect(px + 3, py + 3, T - 6, T - 6);
        g.fillStyle = 'rgba(125, 242, 208, 0.28)'; g.fillRect(px + 9, py + 17, 15, 3); g.fillRect(px + 24, py + 30, 12, 3);
      } else if (r > 0.965) {                  // grate
        g.fillStyle = '#05090b'; for (let i = 0; i < 4; i++) g.fillRect(px + 9 + i * 9, py + 9, 4, 30);
      }
    },
    wall(g, P, px, py, T, x, y) {
      g.fillStyle = P.wall; g.fillRect(px, py, T, T);
      g.fillStyle = P.back;
      for (let row = 0; row < 3; row++) {
        g.fillRect(px, py + row * 16 + 14, T, 2);
        g.fillRect(px + ((row % 2) ? 12 : 33), py + row * 16, 2, 14);
      }
      if (hash(x, y, 1) < 0.18) { g.fillStyle = 'rgba(125, 242, 208, 0.35)'; g.fillRect(px + 6 + Math.floor(hash(x, y, 2) * 33), py + 15, 3, 15); }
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

export function drawTile(g, dungeon, isWall, x, y, T) {
  const set = SETS[dungeon.tileset];
  (isWall ? set.wall : set.floor)(g, dungeon.palette, x * T, y * T, T, x, y);
}