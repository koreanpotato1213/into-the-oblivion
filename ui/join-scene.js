// The short scene when a companion you did not choose finds its way to your lantern. No name prompt.

import { h } from './dom.js';
import { t } from '../core/i18n.js';
import { Menu } from './menu.js';
import { setControls } from './controls.js';
import { sfx } from '../core/audio.js';
import { spriteElement } from './sprite.js';
import { rosterLabel } from './member-label.js';
import { memberById, inTeam } from '../systems/roster.js';

export function openJoinScene(ctx, roster, memberId, onClose) {
  const member = memberById(roster, memberId);
  const who = rosterLabel(roster, member);
  const ok = h('button', { class: 'wide primary' }, t('join.ok'));
  const root = h('div', { class: 'screen dim join-screen' },
    h('div', { class: 'panel join-panel' },
      h('div', { class: 'join-sprite' }, spriteElement(member.species, 7)),
      h('p', {}, t('join.line1')),
      h('p', {}, t('join.line2', { who })),
      h('p', { class: 'note' }, t(inTeam(roster, memberId) ? 'join.inTeam' : 'join.atHome')),
      ok));
  ctx.overlay.append(root);
  setControls('menu.confirm.hint');
  sfx('target');
  const close = () => { root.remove(); onClose(); };
  new Menu([{ el: ok, onConfirm: close }], { onCancel: close });
}