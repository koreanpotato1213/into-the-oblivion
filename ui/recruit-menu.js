// A wild monster you beat asks to come with you. You accept or decline; there is no name prompt.

import { h } from './dom.js';
import { t } from '../core/i18n.js';
import { Menu } from './menu.js';
import { setControls, getControls } from './controls.js';
import { portrait } from './portrait.js';

export function openRecruitMenu(ctx, run, { perform, onClose }) {
  const who = t('species.' + run.offer.species);
  const yes = h('button', { class: 'wide primary' }, t('recruit.yes'));
  const no = h('button', { class: 'wide' }, t('recruit.no'));
  const previous = getControls();
  const root = h('div', { class: 'screen dim' },
    h('div', { class: 'panel menu-panel join-panel recruit-panel' },
      portrait(run.offer.species, 96),
      h('h2', {}, t('recruit.title', { who })),
      h('p', { class: 'note' }, t('recruit.note')),
      yes, no));
  ctx.overlay.append(root);
  setControls('recruit.hint');
  const answer = (accept) => () => {
    root.remove();
    setControls(previous.key, { panel: previous.panel });
    onClose();
    perform({ type: 'recruit', accept });
  };
  new Menu([{ el: yes, onConfirm: answer(true) }, { el: no, onConfirm: answer(false) }]);
}