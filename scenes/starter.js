// Choosing your starter: one card each for the three companions, then a confirmation.
// Nothing is saved until you confirm, so an older save survives if you leave before that.

import { h } from '../ui/dom.js';
import { t } from '../core/i18n.js';
import { input } from '../core/input.js';
import { state } from '../core/state.js';
import { sfx } from '../core/audio.js';
import { setControls } from '../ui/controls.js';
import { spriteElement } from '../ui/sprite.js';
import { Menu } from '../ui/menu.js';
import { persist } from '../ui/persist.js';
import { createTitleArt } from '../ui/title-art.js';
import { SPECIES_BY_ID, STARTER_IDS } from '../data/species.js';
import { MOVES, knownMoves } from '../data/moves.js';
import { rangeIcon } from '../ui/range-icon.js';
import { statBars } from '../ui/meters.js';
import { statsFor } from '../systems/growth.js';
import { createRoster } from '../systems/roster.js';

export const starterScene = {
  enter(ctx) {
    if (!this.art) this.art = createTitleArt();
    let index = 0;
    const root = h('div', { class: 'screen starter-screen' });
    ctx.overlay.append(root);

    const card = (s, i) => h('button', { class: 'starter-card' + (i === index ? ' focused' : ''), onClick: () => { index = i; confirm(); } },
      spriteElement(s.id, 5),
      h('strong', {}, t('species.' + s.id)),
      h('span', { class: 'desc' }, t('starter.desc.' + s.id)),
      statBars(statsFor(s.id)),
      h('ul', {}, knownMoves(s.id).map((id) => h('li', {}, h('span', {}, t('move.' + id)), rangeIcon(MOVES[id].category)))));

    const choose = () => {
      root.replaceChildren(
        h('h2', {}, t('starter.title')),
        h('div', { class: 'starter-cards' }, STARTER_IDS.map((id, i) => card(SPECIES_BY_ID[id], i))));
      setControls('starter.hint');
      input.setHandler((action) => {
        if (action === 'left' || action === 'right') {
          index = (index + (action === 'left' ? STARTER_IDS.length - 1 : 1)) % STARTER_IDS.length;
          sfx('tick');
          choose();
        } else if (action === 'confirm') { sfx('confirm'); confirm(); }
      });
    };

    const confirm = () => {
      const s = SPECIES_BY_ID[STARTER_IDS[index]];
      const yes = h('button', { class: 'wide primary' }, t('starter.yes'));
      const no = h('button', { class: 'wide' }, t('starter.no'));
      root.replaceChildren(h('div', { class: 'panel starter-confirm' },
        spriteElement(s.id, 7),
        h('h2', {}, t('starter.confirm', { who: t('species.' + s.id) })),
        h('p', { class: 'note' }, t('starter.confirmNote')),
        yes, no));
      setControls('menu.confirm.hint');
      new Menu([
        { el: yes, onConfirm: () => { state.roster = createRoster(s.id); persist(); ctx.scenes.go('town'); } },
        { el: no, onConfirm: choose }
      ], { onCancel: choose });
    };

    choose();
  },

  render(g) { this.art.draw(g, performance.now(), false); }
};