// Keyboard + mouse menu. Items: { el, onConfirm?, onLeft?, onRight?, isText?, textEl?, disabled? }
//   - Up/Down moves focus (wraps, skipping disabled items), Left/Right call onLeft/onRight,
//     Enter calls onConfirm, Backspace (or Esc where there is no options menu) calls onCancel.
//   - Mouse: hovering an item focuses it, clicking it confirms.
//   - isText items (text fields) take focus only by keyboard or direct click, are not
//     focused on hover, and do not confirm on click.
//   - onConfirm may return false for a refused action (error sound instead of the confirm sound).

import { input } from '../core/input.js';
import { sfx } from '../core/audio.js';
import { h } from './dom.js';

export class Menu {
  constructor(items, options = {}) {
    this.items = items;
    this.onCancel = options.onCancel;
    this.index = 0;
    items.forEach((item, i) => {
      if (item.disabled) item.el.classList.add('disabled');
      if (!item.isText) item.el.addEventListener('mouseenter', () => { if (!item.disabled) this.focus(i); });
      item.el.addEventListener('click', () => {
        if (item.disabled) return;
        this.focus(i);
        if (!item.isText && item.onConfirm) this.confirm(item);
      });
    });
    this.focus(Math.max(0, items.findIndex((i) => !i.disabled)));
    input.setHandler((action) => this.handle(action));
  }

  focus(i) {
    this.index = i;
    this.items.forEach((item, n) => item.el.classList.toggle('focused', n === i));
    const cur = this.items[i];
    if (cur.isText && cur.textEl) cur.textEl.focus();
    else if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur();
  }

  move(dir) {
    const n = this.items.length;
    let i = this.index;
    for (let step = 0; step < n; step++) {
      i = (i + dir + n) % n;
      if (!this.items[i].disabled) break;
    }
    this.focus(i);
    sfx('tick');
  }

  confirm(item) {
    const result = item.onConfirm();
    sfx(result === false ? 'error' : 'confirm');
  }

  handle(action) {
    const cur = this.items[this.index];
    if (action === 'up') this.move(-1);
    else if (action === 'down') this.move(1);
    else if (action === 'left') { if (cur.onLeft) { cur.onLeft(); sfx('tick'); } }
    else if (action === 'right') { if (cur.onRight) { cur.onRight(); sfx('tick'); } }
    else if (action === 'confirm') { if (cur.onConfirm && !cur.disabled) this.confirm(cur); }
    else if (action === 'cancel' || action === 'options') { if (this.onCancel) { sfx('cancel'); this.onCancel(); } }
  }
}

// Convenience: a full-width menu button bound to an i18n key.
export function buttonItem(key, onConfirm, extraClass = 'wide') {
  return { el: h('button', { class: extraClass, i18n: key }), onConfirm };
}