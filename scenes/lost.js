// Shown on Continue after a run was abandoned (closed or reloaded without "Save and quit").

import { h } from '../ui/dom.js';
import { t } from '../core/i18n.js';
import { Menu } from '../ui/menu.js';
import { setControls } from '../ui/controls.js';
import { state } from '../core/state.js';
import { icon } from '../ui/icon.js';
import { coins, itemRow, rankMeter } from '../ui/meters.js';
import { tally } from '../systems/prep.js';

export const lostScene = {
  enter(ctx) {
    const lost = state.lostRun || { items: [], money: 0 };
    const ok = h('button', { class: 'wide primary' }, t('lost.continue'));
    ctx.overlay.append(h('div', { class: 'screen' },
      h('div', { class: 'panel lost-panel' },
        h('h2', {}, t('lost.title')),
        h('p', {}, t('lost.body')),
        h('div', { class: 'result-row bad' }, h('span', {}, t('results.lost')), coins(t('money.fmt', { n: lost.money })), itemRow(tally(lost.items).map((e) => ({ id: e.id, qty: e.n })))),
        lost.failedJob ? h('p', {}, t(lost.failedJob.story ? 'results.storyStays' : 'results.jobFailed')) : null,
        lost.rankChange ? h('div', { class: 'result-row bad' }, icon('down', 2), h('span', {}, t('results.rankDown')), rankMeter(state.board)) : null,
        h('p', { class: 'note' }, t('lost.safe')),
        ok)));
    setControls('lost.hint');
    new Menu([{ el: ok, onConfirm: () => { state.lostRun = null; ctx.scenes.go('town'); } }]);
  }
};