// The placeholder shapes of wild monsters and the Forgotten, designed on a 20px tile around (0, 0).
// Used on the dungeon map and as dialogue portraits. (Pixel art comes with the art pass.)

import { FOE_BY_ID } from '../data/species.js';

export function drawFoeShape(g, type) {
  const { mark } = FOE_BY_ID[type];
  g.fillStyle = mark.color;
  g.strokeStyle = '#14111f';
  g.lineWidth = 1;
  g.beginPath();
  if (mark.shape === 'circle') g.arc(0, 0, 7, 0, Math.PI * 2);
  else if (mark.shape === 'wings') { g.moveTo(0, 0); g.lineTo(-9, -7); g.lineTo(-9, 7); g.closePath(); g.moveTo(0, 0); g.lineTo(9, -7); g.lineTo(9, 7); g.closePath(); }
  else if (mark.shape === 'bar') g.rect(-9, -4, 18, 8);
  else if (mark.shape === 'blot') { for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i, r = i % 2 ? 5 : 9; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); }
  else if (mark.shape === 'square') g.rect(-7, -7, 14, 14);
  else if (mark.shape === 'mask') g.ellipse(0, -1, 5, 8.5, 0.18, 0, Math.PI * 2);   // tall, tilted
  else if (mark.shape === 'doll') { g.arc(-2, -4, 4, 0, Math.PI * 2); g.moveTo(-3, 0); g.lineTo(5, 1); g.lineTo(2, 8); g.lineTo(-6, 7); g.closePath(); }
  else { g.moveTo(0, -8); g.lineTo(8, 6); g.lineTo(-8, 6); g.closePath(); }
  g.fill();
  g.stroke();
  if (mark.shape === 'mask') {              // a painted smile that does not face you quite right
    g.fillStyle = '#0b0a10'; g.fillRect(-3, -5, 2, 2); g.fillRect(2, -4, 2, 2);
    g.strokeStyle = mark.trim; g.lineWidth = 1.5; g.beginPath(); g.arc(0.5, 0, 3.4, 0.25, Math.PI - 0.1); g.stroke();
  } else if (mark.shape === 'doll') {       // button eyes and cut strings
    g.strokeStyle = mark.trim; g.lineWidth = 1; g.beginPath(); g.arc(-3.5, -5, 1.2, 0, Math.PI * 2); g.moveTo(0.7, -4.5); g.arc(-0.5, -4.5, 1.2, 0, Math.PI * 2);
    g.moveTo(5, 1); g.lineTo(8, -8); g.moveTo(-6, 7); g.lineTo(-9, 9); g.stroke();
  }
}