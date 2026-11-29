// Results: what happened in the run you just finished (state.lastResult, set by the Dungeon scene).
// The game was already saved when the run ended.

import { h } from '../ui/dom.js';
import { t } from '../core/i18n.js';
import { state } from '../core/state.js';
import { Menu, buttonItem } from '../ui/menu.js';
import { setControls } from '../ui/controls.js';

export const resultsScene = {
  enter(ctx) {
    const r = state.lastResult;
    const money = (n) => t('money.fmt', { n });
    const lines = [];

    if (r) {
      if (r.outcome === 'defeat' && r.cause) lines.push(t('results.cause.enemy', { enemy: t('enemy.' + r.cause.type) }));
      lines.push(t('results.floor', { n: r.floor }), t('results.turns', { n: r.turns }), t('results.kills', { n: r.kills }));
      if (r.outcome === 'cleared') {
        lines.push(r.reward
          ? t('results.reward', { money: money(r.reward.money), item: t('item.' + r.reward.item) })
          : t('results.noReward'));
      }
      if (r.outcome === 'defeat' && r.lost) lines.push(t('results.lost', { n: r.lost.items.length, money: money(r.lost.money) }));
      else lines.push(t('results.kept'));
    }

    const toTown = () => ctx.scenes.go('town');
    const items = [
      buttonItem('common.toTown', toTown),
      buttonItem('common.toTitle', () => ctx.scenes.go('title'))
    ];
    ctx.overlay.append(
      h('div', { class: 'screen' },
        h('div', { class: 'panel results' },
          h('h2', { i18n: 'results.title' }),
          r ? h('h3', { class: 'outcome ' + r.outcome }, t('results.outcome.' + r.outcome)) : null,
          ...lines.map((l) => h('p', {}, l)),
          h('div', { class: 'menu' }, items.map((i) => i.el)))));
    setControls('results.hint');
    new Menu(items, { onCancel: toTown });
  }
};