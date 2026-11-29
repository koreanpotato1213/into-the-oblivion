// Shown on Continue after a run was abandoned (closed or reloaded without "Save and quit").

import { h } from '../ui/dom.js';
import { t } from '../core/i18n.js';
import { Menu } from '../ui/menu.js';
import { setControls } from '../ui/controls.js';
import { state } from '../core/state.js';

export const lostScene = {
  enter(ctx) {
    const lost = state.lostRun || { items: [], money: 0 };
    const ok = h('button', { class: 'wide primary' }, t('lost.continue'));
    ctx.overlay.append(h('div', { class: 'screen' },
      h('div', { class: 'panel lost-panel' },
        h('h2', {}, t('lost.title')),
        h('p', {}, t('lost.body')),
        h('p', {}, t('lost.items', { n: lost.items.length, money: t('money.fmt', { n: lost.money }) })),
        lost.items.length ? h('p', { class: 'note' }, lost.items.map((id) => t('item.' + id)).join(t('prep.listSep'))) : null,
        lost.failedJob ? h('p', {}, t(lost.failedJob.story ? 'results.storyStays' : 'results.jobFailed')) : null,
        lost.rankChange ? h('p', { class: 'note' }, t('results.rank', { change: String(lost.rankChange), total: state.board.rank })) : null,
        h('p', { class: 'note' }, t('lost.safe')),
        ok)));
    setControls('lost.hint');
    new Menu([{ el: ok, onConfirm: () => { state.lostRun = null; ctx.scenes.go('town'); } }]);
  }
};