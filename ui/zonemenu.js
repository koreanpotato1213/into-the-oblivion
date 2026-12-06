// ZoneMenu: one or more side-by-side lists ("zones") with a single cursor.
//   Up/Down moves in the active list (wraps), Left/Right switches list (or, on a row that
//   defines onLeft/onRight, acts on that row), Enter confirms, Backspace/X calls onCancel.
//   (Esc belongs to the options menu.)
//   Mouse: hover focuses, click confirms.
// zone = { el, getItems(): item[], emptyKey?, grid? }
//   grid: n draws the items as picture tiles, n to a row (arrows move in both directions; past the
//   side edge they go to the next list). The name is still there for screen readers and tooltips.
// item = { left, right? (string or Node), itemId? (shows the item's picture), art? (a Node), muted?, cls?,
//          onConfirm?, onLeft?, onRight?, skip? (non-selectable info row: shows `node` or `left`) }
// onConfirm may return false to signal a refused action (plays the error sound, not the confirm one).
// Lists are re-read from state after every confirm via render().

import { input } from '../core/input.js';
import { sfx } from '../core/audio.js';
import { t } from '../core/i18n.js';
import { itemIcon } from './icon.js';
import { h } from './dom.js';
import { flash } from './feedback.js';
import { setControls, getControls } from './controls.js';

export class ZoneMenu {
  constructor(zones, opts = {}) {
    this.zones = zones;
    this.opts = opts;        // { onCancel, afterRender, onFocus }
    this.zi = 0;
    this.cur = zones.map(() => 0);
    this.cache = zones.map(() => []);
    this.render();
    this.activate();
  }

  // Take over keyboard input (also used to hand control back after a sub-menu or text field).
  activate() { input.setHandler((action) => this.handle(action)); }

  render() {
    this.zones.forEach((z, zi) => {
      const items = z.getItems();
      this.cache[zi] = items;
      let c = Math.max(0, Math.min(this.cur[zi], items.length - 1));
      if (items[c] && items[c].skip) {
        let j = items.findIndex((x, k) => k >= c && !x.skip);
        if (j < 0) j = items.map((x) => !!x.skip).lastIndexOf(false);
        c = Math.max(0, j);
      }
      this.cur[zi] = c;
      const nodes = items.length
        ? items.map((it, i) => it.skip
          ? (it.node || h('div', { class: 'info ' + (it.cls || '') }, it.left || ''))
          : h('button', {
            class: (z.grid ? 'tile' : 'wide') + ' item' + (it.muted ? ' muted' : '') + (it.cls ? ' ' + it.cls : ''),
            title: z.grid ? it.left : undefined,
            onMouseEnter: () => this.setFocus(zi, i),
            onClick: () => { this.setFocus(zi, i); this.confirm(); }
          }, z.grid
            ? [h('span', { class: 'sr-only' }, it.left), it.art || (it.itemId ? itemIcon(it.itemId, 3) : null)]
            : h('span', { class: 'name' }, it.art || (it.itemId ? itemIcon(it.itemId, 2) : null), it.left),
          it.right !== undefined ? h('span', { class: 'right' }, it.right) : null))        : [h('div', { class: 'empty' }, z.emptyKey ? t(z.emptyKey) : '')];
      z.el.classList.toggle('grid', !!z.grid && items.length > 0);
      if (z.grid) z.el.style.setProperty('--columns', z.grid);
      z.el.replaceChildren(...nodes);
    });
    if (this.opts.afterRender) this.opts.afterRender();
    this.applyFocus();
  }

  setFocus(zi, i) { this.zi = zi; this.cur[zi] = i; this.applyFocus(); }

  applyFocus() {
    this.zones.forEach((z, zi) => {
      z.el.classList.toggle('zone-active', zi === this.zi);
      const items = this.cache[zi];
      Array.from(z.el.children).forEach((child, i) =>
        child.classList.toggle('focused', zi === this.zi && i === this.cur[zi] && items.length > 0 && !(items[i] && items[i].skip)));
    });
    if (this.opts.onFocus) this.opts.onFocus(this.zi, this.cache[this.zi][this.cur[this.zi]]);
  }

  confirm() {
    const item = this.cache[this.zi][this.cur[this.zi]];
    if (item && !item.skip && item.onConfirm) {
      const result = item.onConfirm();
      sfx(result === false ? 'error' : 'confirm');
    }
    this.render();
  }

  step(dir) {
    const items = this.cache[this.zi];
    const n = items.length;
    if (!items.some((x) => !x.skip)) return;
    let c = this.cur[this.zi];
    do { c = (c + dir + n) % n; } while (items[c].skip);
    this.cur[this.zi] = c;
    sfx('tick');
    this.applyFocus();
  }

  // Arrows inside a picture grid. Returns false when the move leaves the grid sideways.
  stepGrid(action, columns) {
    const n = this.cache[this.zi].length;
    const c = this.cur[this.zi];
    let next = c;
    if (action === 'left') { if (c % columns === 0) return false; next = c - 1; }
    else if (action === 'right') { if (c % columns === columns - 1 || c + 1 >= n) return false; next = c + 1; }
    else {
      const rows = Math.ceil(n / columns);
      let row = Math.floor(c / columns);
      do { row = (row + (action === 'up' ? rows - 1 : 1)) % rows; } while (row * columns + (c % columns) >= n);
      next = row * columns + (c % columns);
    }
    this.cur[this.zi] = next;
    sfx('tick');
    this.applyFocus();
    return true;
  }

  handle(action) {
    const { grid } = this.zones[this.zi];
    if (grid && this.cache[this.zi].length && ['up', 'down', 'left', 'right'].includes(action) && this.stepGrid(action, grid)) return;
    if (action === 'up') this.step(-1);
    else if (action === 'down') this.step(1);
    else if (action === 'left' || action === 'right') {
      const item = this.cache[this.zi][this.cur[this.zi]];
      const rowAction = item && !item.skip && (action === 'left' ? item.onLeft : item.onRight);
      if (rowAction) { rowAction(); sfx('tick'); this.render(); }
      else if (action === 'left' && this.zi > 0) { this.zi--; sfx('tick'); this.applyFocus(); }
      else if (action === 'right' && this.zi < this.zones.length - 1) { this.zi++; sfx('tick'); this.applyFocus(); }
    }
    else if (action === 'confirm') this.confirm();
    else if (action === 'cancel' && this.opts.onCancel) { sfx('cancel'); this.opts.onCancel(); }
    else if (action === 'satchel' && this.opts.onSatchel) { sfx('cancel'); this.opts.onSatchel(); }
  }
}

// A titled panel docked at the right edge, so the world stays in view beside it. The keys hint goes
// to the corner hint (and is restored when the menu closes). Returns { root, say(text, isError), remove }.
//   opts.narrow  the slim panel used in the dungeon
//   opts.dim     centred over a dark background (over a screen that has no world behind it)
//   opts.sign    a Node shown before the title
export function createShell(ctx, titleKey, bodyNodes, hintKey = 'menu.hint', titleText = null, opts = {}) {
  const status = h('p', { class: 'status' });
  const root = h('div', { class: opts.dim ? 'screen dim' : 'side-shell' + (opts.narrow ? ' narrow' : '') },
    h('div', { class: 'panel menu-panel' },
      h('div', { class: 'panel-title' }, opts.sign || null, h('h2', {}, titleText !== null ? titleText : t(titleKey))),
      ...bodyNodes,
      status));
  ctx.overlay.append(root);
  const previous = getControls();
  setControls(hintKey, { panel: !!opts.narrow });
  return {
    root,
    status,
    say: (text, isError = false) => { status.textContent = text; if (isError) flash(status); },
    remove: () => { root.remove(); setControls(previous.key, { panel: previous.panel }); }
  };
}
// A titled column holding one zone list. Returns { col, list, title }.
export function column(titleText) {
  const title = h('h3', {}, titleText);
  const list = h('div', { class: 'list' });
  return { col: h('div', { class: 'col' }, title, list), list, title };
}