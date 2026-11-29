// Small visual feedback helpers.

// Restart a CSS "flash" animation on an element (used for errors and "Toolbox full").
export function flash(el) {
  if (!el) return;
  el.classList.remove('flash');
  void el.offsetWidth; // force a reflow so the animation restarts
  el.classList.add('flash');
}

// True when the player asked the OS to reduce motion (screen shake is then skipped).
export function reducedMotion() {
  try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
}
