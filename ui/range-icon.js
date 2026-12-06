// A small picture of which tiles a move covers: gold = you, coloured = tiles it reaches.
// Multi-hit shows its single tile in slices; a status move shows only you, with a ring.

import { h } from './dom.js';
import { t } from '../core/i18n.js';

const N = 5, CELL = 6;
const SHAPES = {
  single: { me: [1, 2], hits: [[2, 2]] },
  multi: { me: [1, 2], hits: [[2, 2]], sliced: true },
  surround: { me: [2, 2], hits: [[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [1, 3], [2, 3], [3, 3]] },
  line: { me: [0, 2], hits: [[1, 2], [2, 2], [3, 2], [4, 2]] },
  room: { me: [2, 2], hits: Array.from({ length: N * N }, (_, i) => [i % N, Math.floor(i / N)]).filter(([x, y]) => x !== 2 || y !== 2) },
  status: { me: [2, 2], hits: [], ring: true }
};

export function rangeIcon(category) {
  const label = t('cat.' + category);
  const el = h('canvas', { class: 'range-icon', width: N * CELL, height: N * CELL, role: 'img', 'aria-label': label, title: label });
  const g = el.getContext('2d');
  const { me, hits, sliced, ring } = SHAPES[category];
  const cell = ([x, y], colour) => { g.fillStyle = colour; g.fillRect(x * CELL, y * CELL, CELL - 1, CELL - 1); };
  for (let i = 0; i < N * N; i++) cell([i % N, Math.floor(i / N)], 'rgba(255,255,255,0.07)');
  for (const hit of hits) cell(hit, '#ff7a5c');
  if (sliced) { g.fillStyle = '#171a24'; for (const dx of [1, 3]) g.fillRect(hits[0][0] * CELL + dx, hits[0][1] * CELL, 1, CELL - 1); }
  cell(me, '#ffc65c');
  if (ring) { g.strokeStyle = '#a9d8ff'; g.lineWidth = 2; g.beginPath(); g.arc(N * CELL / 2 - 0.5, N * CELL / 2 - 0.5, 10, 0, Math.PI * 2); g.stroke(); }
  return el;
}