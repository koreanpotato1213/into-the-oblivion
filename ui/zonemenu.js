// ZoneMenu: one or more side-by-side lists ("zones") with a single cursor.
//   Up/Down moves in the active list (wraps), Left/Right switches list (or, on a row that
//   defines onLeft/onRight, acts on that row), Enter confirms, Backspace/X calls onCancel.
//   (Esc belongs to the options menu.)
//   Mouse: hover focuses, click confirms.
// zone = { el, getItems(): item[], emptyKey? }
// item = { left, right? (string or Node), itemId? (shows the category colour + shape), muted?, cls?,
//          onConfirm?, onLeft?, onRight?, skip? (non-selectable info row: shows `node` or `left`) }
// onConfirm may return false to signal a refused action (plays the error sound, not the confirm one).
// Lists are re-read from state after every confirm via render().

import { input } from '../core/input.js';
import { sfx } from '../core/audio.js';
import { t } from '../core/i18n.js';
import { styleOfItem } from '../data/categories.js';
import { h } from './dom.js';
import { flash } from './feedback.js';
import { setControls, getControls } from './controls.js';

// Small coloured shape: the item's category, in the same colour/shape everywhere.
export function categoryDot(itemId) {
  const s = styleOfItem(itemId);
  if (!s) return null;
  return h('span', { class: 'dot dot-' + s.shape, style: 'background:' + s.color });
}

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
            class: 'wide item' + (it.muted ? ' muted' : '') + (it.cls ? ' ' + it.cls : ''),
            onMouseEnter: () => this.setFocus(zi, i),
            onClick: () => { this.setFocus(zi, i); this.confirm(); }
          }, h('span', { class: 'name' }, it.itemId ? categoryDot(it.itemId) : null, it.left),
          it.right !== undefined ? h('span', { class: 'right' }, it.right) : null))
        : [h('div', { class: 'empty' }, z.emptyKey ? t(z.emptyKey) : '')];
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

  handle(action) {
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

// Full-screen dimmed overlay with a titled panel. The keys hint goes to the corner hint
// (and is restored when the menu closes). Returns { root, say(text, isError), remove }.
export function createShell(ctx, titleKey, bodyNodes, hintKey = 'menu.hint', titleText = null) {
  const status = h('p', { class: 'status' });
  const root = h('div', { class: 'screen dim' },
    h('div', { class: 'panel menu-panel' },
      h('h2', {}, titleText !== null ? titleText : t(titleKey)),
      ...bodyNodes,
      status));
  ctx.overlay.append(root);
  const previous = getControls();
  setControls(hintKey);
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