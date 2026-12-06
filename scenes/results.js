// Results: what happened in the run you just finished (state.lastResult, set by the Dungeon scene).
// Shown mostly as pictures. The game was already saved when the run ended.

import { h } from '../ui/dom.js';
import { t } from '../core/i18n.js';
import { state } from '../core/state.js';
import { Menu, buttonItem } from '../ui/menu.js';
import { setControls } from '../ui/controls.js';
import { THANKS } from '../data/story.js';
import { fillLine } from '../ui/story-lines.js';
import { memberLabel } from '../ui/member-label.js';
import { portrait } from '../ui/portrait.js';
import { icon } from '../ui/icon.js';
import { bar, dots, coins, itemRow, rankMeter, signs } from '../ui/meters.js';
import { tally } from '../systems/prep.js';
import { DUNGEON_BY_ID } from '../data/dungeons.js';
import { BALANCE } from '../data/balance.js';

// One companion: portrait, progress toward the next level, and any good news.
const growthCard = (g) => h('div', { class: 'growth-card' + (g.levelUp ? ' levelled' : '') },
  portrait(g.species, 48),
  h('div', {},
    h('strong', {}, memberLabel(g)),
    bar('xp', { label: t('stat.xp') }).set((g.progress || 0) * 100, 100).el,
    g.levelUp ? h('span', { class: 'good' }, icon('up', 1), t('results.levelUp')) : null,
    ...g.learned.map((id) => h('span', { class: 'good' }, t('results.learned', { move: t('move.' + id) })))));

export const resultsScene = {
  enter(ctx) {
    const r = state.lastResult;
    const body = [];
    const lines = [];

    if (r) {
      const floors = DUNGEON_BY_ID[r.dungeon].floors;
      body.push(h('div', { class: 'result-row' }, h('span', {}, t('place.' + r.dungeon)), dots(r.floor, floors, t('dungeon.floor', { n: r.floor, max: floors }))));
      if (r.outcome === 'defeat' && r.cause) lines.push(r.cause.src === 'enemy' ? t('results.cause.enemy', { enemy: t('species.' + r.cause.type) }) : t('results.cause.' + r.cause.src));

      if (r.outcome === 'cleared') {
        if (r.requesterJoins) lines.push(t('results.requesterJoins', { who: t('species.' + r.job.requester) }));
        else if (r.reward) body.push(h('div', { class: 'result-row' }, h('span', {}, t('results.reward')), coins(t('money.fmt', { n: r.reward.money })), itemRow([{ id: r.reward.item, qty: 1 }])));
        if (r.job && r.job.story) lines.push(t('results.storyDone'));
        else if (r.job) lines.push(t('results.thanks', { who: t('species.' + r.job.requester), line: fillLine(THANKS[r.job.requester], { requester: r.job.requester }) }));
      }
      if (r.outcome === 'defeat' && r.lost) {
        body.push(h('div', { class: 'result-row bad' }, h('span', {}, t('results.lost')), coins(t('money.fmt', { n: r.lost.money })), itemRow(tally(r.lost.items).map((e) => ({ id: e.id, qty: e.n })))));
      }
      body.push(h('div', { class: 'growth-cards' }, r.growth.map(growthCard)));
      if (r.skillPoints) body.push(h('div', { class: 'result-row' }, h('span', {}, t('results.skillPoints')), signs('spark', r.skillPoints, t('stat.points'), 2)));
      if (r.rankChange) body.push(h('div', { class: 'result-row' + (r.rankChange < 0 ? ' bad' : '') }, icon(r.rankChange > 0 ? 'up' : 'down', 2), h('span', {}, t(r.rankChange > 0 ? 'results.rankUp' : 'results.rankDown')), rankMeter(state.board)));

      if (r.outcome === 'defeat' && r.job) lines.push(t(r.job.story ? 'results.storyStays' : 'results.jobFailed'));
      for (const m of r.newMembers.filter((n) => n.how === 'asked')) lines.push(t('results.recruitJoined', { who: t('species.' + m.species) }));
      if (r.newMembers.length) lines.push(t('results.atHome'));
      if (r.lostRecruits) lines.push(t('results.recruitsLost'));
      if (r.passiveWaiting) lines.push(t('results.passiveWaiting'));
      if (r.joined) lines.push(t('results.joined'));
      else if (r.outcome === 'cleared' && !r.hadJob && state.roster.jobsDone < BALANCE.team.joinAfterJobs.length) lines.push(t('results.noJobJoin'));
    }

    const toTown = () => ctx.scenes.go('town');
    const items = [
      buttonItem('common.toTown', toTown),
      buttonItem('common.toTitle', () => ctx.scenes.go('title'))
    ];
    ctx.overlay.append(
      h('div', { class: 'screen' },
        h('div', { class: 'panel results' },
          h('h2', { class: 'outcome ' + (r ? r.outcome : '') }, t(r ? 'results.outcome.' + r.outcome : 'results.title')),
          ...body,
          h('div', { class: 'result-lines' }, lines.map((l) => h('p', {}, l))),
          h('div', { class: 'menu' }, items.map((i) => i.el)))));
    setControls('results.hint');
    new Menu(items, { onCancel: toTown });
  }
};