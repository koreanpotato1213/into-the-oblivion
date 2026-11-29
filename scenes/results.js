// Results: what happened in the run you just finished (state.lastResult, set by the Dungeon scene).
// The game was already saved when the run ended.

import { h } from '../ui/dom.js';
import { t } from '../core/i18n.js';
import { state } from '../core/state.js';
import { Menu, buttonItem } from '../ui/menu.js';
import { setControls } from '../ui/controls.js';
import { THANKS } from '../data/story.js';
import { fillLine } from '../ui/story-lines.js';
import { memberLabel } from '../ui/member-label.js';
import { BALANCE } from '../data/balance.js';

export const resultsScene = {
  enter(ctx) {
    const r = state.lastResult;
    const money = (n) => t('money.fmt', { n });
    const lines = [];

    if (r) {
      if (r.outcome === 'defeat' && r.cause) lines.push(r.cause.src === 'enemy' ? t('results.cause.enemy', { enemy: t('species.' + r.cause.type) }) : t('results.cause.' + r.cause.src));
      lines.push(t('place.' + r.dungeon), t('results.floor', { n: r.floor }), t('results.turns', { n: r.turns }), t('results.kills', { n: r.kills }));
      if (r.outcome === 'cleared') {
        if (r.requesterJoins) lines.push(t('results.requesterJoins', { who: t('species.' + r.job.requester) }));
        else lines.push(r.reward
          ? t('results.reward', { money: money(r.reward.money), item: t('item.' + r.reward.item) })
          : t('results.noReward'));
      }
      if (r.outcome === 'cleared' && r.job) {
        if (r.job.story) lines.push(t('results.storyDone'));
        else lines.push(t('results.thanks', { who: t('species.' + r.job.requester), line: fillLine(THANKS[r.job.requester], { requester: r.job.requester }) }));
      }
      if (r.outcome === 'defeat' && r.job) lines.push(t(r.job.story ? 'results.storyStays' : 'results.jobFailed'));
      for (const m of r.newMembers.filter((n) => n.how === 'asked')) lines.push(t('results.recruitJoined', { who: t('species.' + m.species) }));
      if (r.newMembers.length) lines.push(t('results.atHome'));
      if (r.lostRecruits) lines.push(t('results.recruitsLost'));
      for (const g of r.growth) {
        const news = [];     // one line per companion
        if (g.xp) news.push(t('results.xp', { n: g.xp }));
        if (g.levelUp) news.push(t('results.levelUp', { n: g.level }));
        for (const id of g.learned) news.push(t('results.learned', { move: t('move.' + id) }));
        if (news.length) lines.push(`${memberLabel(g)}: ${news.join(' · ')}`);
      }
      if (r.skillPoints) lines.push(t('results.skillPoints', { n: r.skillPoints }));
      if (r.passiveWaiting) lines.push(t('results.passiveWaiting'));
      if (r.rankChange) lines.push(t('results.rank', { change: (r.rankChange > 0 ? '+' : '') + r.rankChange, total: state.board.rank }));
      if (r.outcome === 'defeat' && r.lost) lines.push(t('results.lost', { n: r.lost.items.length, money: money(r.lost.money) }));
      else lines.push(t('results.kept'));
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
          h('h2', { i18n: 'results.title' }),
          r ? h('h3', { class: 'outcome ' + r.outcome }, t('results.outcome.' + r.outcome)) : null,
          h('div', { class: 'result-lines' + (lines.length > 9 ? ' two' : '') }, lines.map((l) => h('p', {}, l))),
          h('div', { class: 'menu' }, items.map((i) => i.el)))));
    setControls('results.hint');
    new Menu(items, { onCancel: toTown });
  }
};