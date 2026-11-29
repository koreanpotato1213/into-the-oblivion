// New Game: the player names themselves (Korean or English; empty = the default name).

import { h } from '../ui/dom.js';
import { t } from '../core/i18n.js';
import { Menu } from '../ui/menu.js';
import { setControls } from '../ui/controls.js';
import { createTitleArt } from '../ui/title-art.js';
import { flash } from '../ui/feedback.js';
import { newGame } from '../core/state.js';
import { validateName, cleanName } from '../systems/names.js';
import { BALANCE } from '../data/balance.js';

export const nameScene = {
  enter(ctx) {
    if (!this.art) this.art = createTitleArt();
    const max = BALANCE.names.playerMax;
    const field = h('input', { type: 'text', class: 'name-input', autocomplete: 'off', spellcheck: 'false', i18nPlaceholder: 'name.placeholder' });
    field.placeholder = t('name.placeholder');
    const count = h('span', { class: 'mono name-count' });
    const status = h('p', { class: 'status' });
    const updateCount = () => {
      const n = [...cleanName(field.value)].length;
      count.textContent = t('name.count', { n, max });
      count.classList.toggle('over', n > max);
    };
    field.addEventListener('input', () => { updateCount(); status.textContent = ''; });

    const submit = () => {
      const r = validateName(field.value, max);
      if (!r.ok) { status.textContent = t('name.err.' + r.reason, { max }); flash(status); field.focus(); return false; }
      newGame(r.name);        // saved once the starter is chosen
      ctx.scenes.go('story', { id: 'lantern', next: 'starter' });
      return true;
    };
    const back = () => ctx.scenes.go('title');

    const row = h('div', { class: 'row name-row' }, field, count);
    const ok = h('button', { class: 'primary' }, t('name.ok'));
    const backBtn = h('button', { class: 'wide' }, t('common.back'));
    ctx.overlay.append(h('div', { class: 'screen' },
      h('div', { class: 'panel' },
        h('h2', {}, t('name.title')),
        row,
        h('p', { class: 'note' }, t('name.rule', { max, def: t('name.default') })),
        status, ok, backBtn)));

    updateCount();
    setControls('name.hint');
    new Menu([
      { el: row, isText: true, textEl: field, onConfirm: submit },
      { el: ok, onConfirm: submit },
      { el: backBtn, onConfirm: back }
    ], { onCancel: back });
  },

  render(g) { this.art.draw(g, performance.now(), false); }
};