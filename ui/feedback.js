// Small visual feedback helpers.

import { getSettings } from '../core/settings.js';

// Restart a CSS "flash" animation on an element (used for errors and "Satchel full").
export function flash(el) {
  if (!el) return;
  el.classList.remove('flash');
  void el.offsetWidth; // force a reflow so the animation restarts
  el.classList.add('flash');
}

// True when the OS asks for less motion, or "Reduce distortion" is on (screen shake is then skipped;
// CSS turns flashes into a steady highlight).
export function reducedMotion() {
  if (getSettings().reduceDistortion) return true;
  try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
}