// The options menu: Esc anywhere in the plaza (including its menus) or the dungeon. The game is
// turn-based, so opening it pauses everything. A scene allows it by having a pause() method that
// returns { inDungeon, saveAndQuit(): boolean, relocalize() }.

import { input } from '../core/input.js';
import { t } from '../core/i18n.js';
import { getSettings } from '../core/settings.js';
import { sfx } from '../core/audio.js';
import { h } from './dom.js';
import { Menu } from './menu.js';
import { getControls, setControls } from './controls.js';
import { settingsPanel } from './settings-panel.js';
import { controlsList } from './controls-list.js';

let open = null; // { close() } while the menu is shown

export const isOptionsOpen = () => open !== null;
export const forgetOptions = () => { open = null; }; // the scene changed underneath

// Returns true if Esc was used up here.
export function toggleOptions(scenes) {
  if (open) { sfx('cancel'); open.close(); return true; }
  const scene = scenes.scene;
  if (!scene || !scene.pause) return false;
  sfx('confirm');
  show(scenes, scene.pause());
  return true;
}

function show(scenes, pause) {
  const overlay = scenes.ctx.overlay;
  const previousHandler = input.getHandler();
  const previousControls = getControls();
  const focused = document.activeElement instanceof HTMLInputElement ? document.activeElement : null;
  if (focused) focused.blur();
  const languageAtOpen = getSettings().lang;
  const root = h('div', { class: 'screen dim options-layer' });
  overlay.append(root);

  const close = () => {
    root.remove();
    open = null;
    // a language change needs the scene underneath to be rebuilt in the new language
    if (getSettings().lang !== languageAtOpen && pause.relocalize) { pause.relocalize(); return; }
    input.setHandler(previousHandler);
    setControls(previousControls.key, { panel: previousControls.panel });
    if (focused) focused.focus();
  };
  open = { close };

  const page = (titleKey, body, items, onCancel) => {
    const title = h('h2', {}, t(titleKey));
    root.replaceChildren(h('div', { class: 'panel options' }, title, ...body));
    setControls('options.hint');
    new Menu(items, { onCancel });
    return title;
  };

  const main = () => {
    const status = h('p', { class: 'status' });
    const button = (key, fn, cls = 'wide') => ({ el: h('button', { class: cls }, t(key)), onConfirm: fn });
    const items = [
      button('options.resume', close, 'wide primary'),
      button('options.settings', settings),
      button('options.controls', controls),
      button('options.saveQuit', () => {
        if (!pause.saveAndQuit()) { status.textContent = t('save.failed'); return false; }
        open = null;
        scenes.go('title');
        return true;
      })
    ];
    const warning = pause.inDungeon ? h('p', { class: 'warn' }, t('options.dungeonWarning')) : null;
    page('options.title', [h('div', { class: 'menu' }, items.map((i) => i.el)), warning, status].filter(Boolean), items, close);
  };

  const settings = () => {
    let title = null;
    const panel = settingsPanel({ onBack: main, onChange: () => { if (title) title.textContent = t('options.settings'); setControls('options.hint'); } });
    title = page('options.settings', [panel.el], panel.items, main);
  };

  const controls = () => {
    const back = { el: h('button', { class: 'wide' }, t('common.back')), onConfirm: main };
    page('options.controls', [controlsList(), back.el], [back], main);
  };

  main();
}