// Title screen: animated pixel town, pixel logo, New Game / Continue / Settings / Credits.

import { h } from '../ui/dom.js';
import { t } from '../core/i18n.js';
import { Menu } from '../ui/menu.js';
import { setControls } from '../ui/controls.js';
import { createTitleArt } from '../ui/title-art.js';
import { settingsPanel } from '../ui/settings-panel.js';
import { continueGame } from '../ui/flow.js';
import { readSave } from '../core/save-slot.js';

export const titleScene = {
  enter(ctx) {
    if (!this.art) this.art = createTitleArt();
    this.showLogo = true;
    const root = h('div', { class: 'title-root' });
    ctx.overlay.append(h('h1', { class: 'sr-only', i18n: 'game.title' }), root);

    const button = (key, onConfirm, opts = {}) => ({ el: h('button', { class: 'wide title-button' }, t(key)), onConfirm, ...opts });
    // Panels are rebuilt on every change, so their text always matches the language.
    const show = (panel, items, { onCancel, hint = 'title.hint', logo = true } = {}) => {
      this.showLogo = logo;
      root.replaceChildren(panel);
      setControls(hint);
      return new Menu(items, { onCancel });
    };

    // the opening plays first; it ends by asking for your name
    const startGame = () => ctx.scenes.go('story', { id: 'opening', next: 'name' });

    const main = (focus = null) => {
      const hasSave = readSave() !== null;
      const items = [
        button('title.new', () => (hasSave ? confirmNew() : startGame())),
        button('title.continue', () => continueGame(ctx.scenes), { disabled: !hasSave }),
        button('title.settings', settings),
        button('title.credits', credits)
      ];
      const menu = show(h('div', { class: 'title-menu' }, items.map((i) => i.el)), items);
      menu.focus(focus !== null ? focus : (hasSave ? 1 : 0));
    };

    const confirmNew = () => {
      const items = [button('title.confirmNo', () => main(0)), button('title.confirmYes', startGame)];
      show(h('div', { class: 'title-menu wide-menu' }, h('p', { class: 'warn' }, t('title.confirmNew')), items.map((i) => i.el)), items, { onCancel: () => main(0) });
    };

    const settings = () => {
      const heading = h('h2', {}, t('title.settings'));
      const panel = settingsPanel({ onBack: () => main(2), onChange: () => { heading.textContent = t('title.settings'); setControls('settings.hint'); } });
      show(h('div', { class: 'panel title-panel' }, heading, panel.el), panel.items, { onCancel: () => main(2), hint: 'settings.hint', logo: false });
    };

    const credits = () => {
      const back = button('common.back', () => main(3));
      show(h('div', { class: 'panel title-panel' },
        h('h2', {}, t('credits.title')),
        ...['credits.line1', 'credits.by', 'credits.line2', 'credits.line3', 'credits.line4'].map((k) => h('p', {}, t(k))),
        back.el), [back], { onCancel: () => main(3), logo: false });
    };

    main();
  },

  render(g) { this.art.draw(g, performance.now(), this.showLogo); }
};