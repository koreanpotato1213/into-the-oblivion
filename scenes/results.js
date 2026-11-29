// Results: what happened in the run you just finished (state.lastResult, set by the Dungeon scene),
// then the 1-5 question "Preparing felt like a choice, not a chore". You must answer before you can
// continue. In playtest mode it also shows progress and what comes next.

import { h } from '../ui/dom.js';
import { t } from '../core/i18n.js';
import { input } from '../core/input.js';
import { sfx } from '../core/audio.js';
import { setControls } from '../ui/controls.js';
import { flash } from '../ui/feedback.js';
import { state, advancePlaytest } from '../core/state.js';
import { BALANCE } from '../data/balance.js';
import * as telemetry from '../systems/telemetry.js';
import { Menu, buttonItem } from '../ui/menu.js';

export const resultsScene = {
  enter(ctx) {
    const r = state.lastResult;
    const pt = state.playtest;
    const money = (n) => t('money.fmt', { n });
    const lines = [];

    if (r) {
      if (r.outcome === 'defeat' && r.cause) {
        lines.push(r.cause.src === 'starved'
          ? t('results.cause.starved')
          : t('results.cause.enemy', { enemy: t('enemy.' + r.cause.type) }));
      }
      lines.push(t('results.floor', { n: r.floor }), t('results.turns', { n: r.turns }), t('results.kills', { n: r.kills }));
      if (r.outcome === 'cleared') {
        lines.push(r.reward
          ? t('results.reward', { money: money(r.reward.money), item: t('item.' + r.reward.item) })
          : t('results.noReward'));
      }
      if (r.outcome === 'defeat' && r.lost) lines.push(t('results.lost', { n: r.lost.items.length, money: money(r.lost.money) }));
      else lines.push(t('results.kept'));
    }

    // playtest progress
    const total = BALANCE.telemetry.runsPerBlock * 2;
    const ptLines = [];
    if (r && pt.enabled) {
      ptLines.push(t('results.playtest.progress', { n: pt.runsDone, total }));
      if (pt.plan === 'switch') ptLines.push(t('results.playtest.switch', { v: pt.order[1].toUpperCase() }));
      if (pt.plan === 'done') ptLines.push(t('results.playtest.done'));
    }
    const finished = pt.enabled && pt.plan === 'done';

    // ---- rating (required) ----
    let rated = !r;           // nothing to rate when there is no run (never happens in normal play)
    let cursor = null;        // highlighted score for Left/Right; null until the tester moves it (no default answer)
    const status = h('p', { class: 'status' });
    const scoreBtns = [1, 2, 3, 4, 5].map((n) => h('button', { class: 'opt rate', onClick: () => setScore(n) }, String(n)));
    const rateBlock = h('div', { class: 'rate-block' },
      h('div', { class: 'rate-prompt' }, t('results.rate.prompt')),
      h('div', { class: 'opts' }, scoreBtns),
      h('div', { class: 'rate-scale' }, h('span', {}, t('results.rate.low')), h('span', {}, t('results.rate.high'))));

    const paint = (score) => scoreBtns.forEach((b, i) => {
      b.classList.toggle('selected', score === i + 1);
      b.classList.toggle('cursor', score === null && cursor === i);
    });
    const setContinueEnabled = () => items.slice(1).forEach((i) => i.el.classList.toggle('disabled', !rated));

    const setScore = (n) => {
      if (!r) return;
      telemetry.setRating(state.lastRowIndex, n);
      rated = true;
      cursor = n - 1;
      paint(n);
      status.textContent = t('results.rate.thanks', { n });
      sfx('rate');
      setContinueEnabled();
      if (menu.index === 0) menu.focus(1);
    };

    // ---- continue buttons ----
    const guard = (fn) => () => { if (!rated) { status.textContent = t('results.rate.needed'); flash(status); return false; } fn(); };
    const toTown = guard(() => { advancePlaytest(); telemetry.startPrep(); ctx.scenes.go('town'); });
    const toTitle = guard(() => ctx.scenes.go('title'));
    const items = [
      {
        el: rateBlock,
        onLeft: () => { if (!rated) { cursor = cursor === null ? 4 : Math.max(0, cursor - 1); paint(null); } },
        onRight: () => { if (!rated) { cursor = cursor === null ? 0 : Math.min(4, cursor + 1); paint(null); } },
        onConfirm: () => { if (cursor === null) { status.textContent = t('results.rate.needed'); flash(status); return false; } setScore(cursor + 1); }
      },
      ...(finished ? [] : [buttonItem('common.toTown', toTown)]),
      buttonItem('common.toTitle', toTitle)
    ];

    ctx.overlay.append(
      h('div', { class: 'screen' },
        h('div', { class: 'panel results' },
          h('h2', { i18n: 'results.title' }),
          r ? h('h3', { class: 'outcome ' + r.outcome }, t('results.outcome.' + r.outcome)) : null,
          ...lines.map((l) => h('p', {}, l)),
          ...ptLines.map((l) => h('p', { class: 'ptline' }, l)),
          r ? rateBlock : null,
          h('div', { class: 'menu' }, items.slice(1).map((i) => i.el)),
          status)));
    setControls('results.hint');

    paint(null);
    setContinueEnabled();
    const menu = new Menu(r ? items : items.slice(1));
    // digits 1-5 rate directly; everything else goes to the menu
    input.setHandler((action, e) => {
      if ((action === 'move1' || action === 'move2' || action === 'digit') && e) {
        const m = /(\d)$/.exec(e.code);
        if (m && +m[1] >= 1 && +m[1] <= 5) { setScore(+m[1]); return; }
      }
      menu.handle(action);
    });
  }
};
