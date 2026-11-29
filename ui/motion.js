// Tells the drawing code who has just moved, so they show their walk frames for a moment.
// For looks only: it watches positions and never changes them.

import { BALANCE } from '../data/balance.js';

export function createMotion() {
  const seen = new Map();   // key -> { x, y, until }
  return function walking(key, x, y, now) {
    const was = seen.get(key);
    if (!was) { seen.set(key, { x, y, until: 0 }); return false; }
    if (was.x !== x || was.y !== y) { was.x = x; was.y = y; was.until = now + BALANCE.pixelArt.stepShownMs; }
    return now < was.until;
  };
}