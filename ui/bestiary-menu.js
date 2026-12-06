// The bestiary, in the Lantern House: every creature of the dungeons. Each is a black shadow until
// you have defeated one; then it shows in colour with where it lives and a few words about it.

import { h } from './dom.js';
import { t } from '../core/i18n.js';
import { state } from '../core/state.js';
import { BESTIARY_IDS } from '../data/species.js';
import { DUNGEONS } from '../data/dungeons.js';
import { ZoneMenu, createShell, column } from './zonemenu.js';
import { portrait } from './portrait.js';
import { dots } from './meters.js';

const COLUMNS = 5;
const home = (id) => DUNGEONS.find((d) => Object.keys(d.enemyWeights[1]).includes(id));

export function openBestiaryMenu(ctx, onClose) {
  const list = column('');
  const detail = h('div', { class: 'bestiary-detail' });
  const known = (id) => state.bestiary.includes(id);
  const found = state.bestiary.length;
  const shell = createShell(ctx, 'bestiary.title', [
    h('div', { class: 'bestiary-count' }, dots(found, BESTIARY_IDS.length, t('bestiary.found', { n: found, total: BESTIARY_IDS.length })), h('span', { class: 'note' }, t('bestiary.found', { n: found, total: BESTIARY_IDS.length }))),
    h('div', { class: 'cols' }, list.col, detail)], 'roster.hint');

  const show = (id) => {
    if (!id) return;
    const place = home(id);
    detail.replaceChildren(...(known(id)
      ? [portrait(id, 96), h('strong', {}, t('species.' + id)), h('span', { class: 'note' }, place ? t('bestiary.lives', { place: t('place.' + place.id) }) : t('bestiary.anywhere')), h('p', {}, t('bestiary.' + id))]
      : [h('span', { class: 'shadow' }, portrait(id, 96)), h('strong', {}, '???'), h('p', { class: 'note' }, t('bestiary.unknown'))]));
  };

  new ZoneMenu([{
    el: list.list,
    grid: COLUMNS,
    getItems: () => BESTIARY_IDS.map((id) => ({
      left: known(id) ? t('species.' + id) : '???',
      art: h('span', { class: known(id) ? '' : 'shadow' }, portrait(id, 48)),
      id
    }))
  }], {
    onFocus: (zi, item) => show(item && item.id),
    onCancel: () => { shell.remove(); onClose(); }
  });
}
