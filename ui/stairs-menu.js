// Stepping onto the stairs asks before going down. No leaves you standing on them.

import { h } from './dom.js';
import { t } from '../core/i18n.js';
import { Menu } from './menu.js';
import { setControls, getControls } from './controls.js';

export function openStairsMenu(ctx, { perform, onClose }) {
  const yes = h('button', { class: 'wide primary' }, t('stairs.yes'));
  const no = h('button', { class: 'wide' }, t('stairs.no'));
  const previous = getControls();
  const root = h('div', { class: 'screen dim' },
    h('div', { class: 'panel menu-panel stairs-panel' }, h('h2', {}, t('stairs.title')), yes, no));
  ctx.overlay.append(root);
  setControls('recruit.hint');
  const answer = (go) => () => {
    root.remove();
    setControls(previous.key, { panel: previous.panel });
    onClose();
    perform({ type: 'stairs', go });
  };
  new Menu([{ el: yes, onConfirm: answer(true) }, { el: no, onConfirm: answer(false) }]);
}
