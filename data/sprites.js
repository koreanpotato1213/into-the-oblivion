// All character art: 20x20 pictures shown at x3 (a little taller than a 16px tile), drawn by build/art/make.py into data/art.js.
// Designs and colours follow DESIGN.md. Characters face right; the game mirrors them to face left.
//
// Each picture is animated by moving parts of it:
//   idle: [still, breathing]   walk: [one foot up, still, other foot up, still]

import { ART } from './art.js';

const SHIFT = 1;   // pixels a breath or a step moves (one chunky pixel)
const blank = (width) => '.'.repeat(width);

// Breathing: everything above `split` settles down.
function breathe(rows, split) {
  const w = rows[0].length;
  return [...Array(SHIFT).fill(blank(w)), ...rows.slice(0, split - SHIFT), ...rows.slice(split)];
}

// A step: the lower part of one side (from row `legs` down) lifts.
function step(rows, legs, left) {
  const w = rows[0].length, half = w >> 1;
  return rows.map((row, y) => {
    if (y < legs) return row;
    const below = y + SHIFT < rows.length ? rows[y + SHIFT] : blank(w);
    return left ? below.slice(0, half) + row.slice(half) : row.slice(0, half) + below.slice(half);
  });
}

function sprite({ palette, rows, split, legs }) {
  const frames = Object.freeze({
    idle: Object.freeze([rows, breathe(rows, split)]),
    walk: Object.freeze([step(rows, legs, true), rows, step(rows, legs, false), rows])
  });
  return Object.freeze({ palette: Object.freeze(palette), rows: Object.freeze(rows), frames });
}

export const SPRITES = Object.freeze(Object.fromEntries(Object.entries(ART).filter(([id]) => !id.startsWith('keeper:')).map(([id, a]) => [id, sprite(a)])));

// The Keeper (you), looking down, up or to the right.
export const KEEPER = Object.freeze({
  down: sprite(ART['keeper:down']),
  up: sprite(ART['keeper:up']),
  right: sprite(ART['keeper:right'])
});
