// The Plea Post: one job in each dungeon. Accepting another job replaces the current one.
// A finished or failed job is replaced by a new one; escaping keeps it.

import { state } from '../core/state.js';
import { t } from '../core/i18n.js';
import { h } from './dom.js';
import { ZoneMenu, createShell, column } from './zonemenu.js';
import { DUNGEON_BY_ID } from '../data/dungeons.js';
import { rewardFor } from '../systems/jobs.js';
import { openSpots } from '../systems/roster.js';
import { portrait } from './portrait.js';
import { jobTitle } from './job-text.js';

export function openJobBoardMenu(ctx, onClose) {
  const jobs = column(t('job.pick'));
  const detail = h('div', { class: 'detail job-detail' });
  const rank = h('p', { class: 'note' }, t('job.rank', { n: state.board.rank }));
  const shell = createShell(ctx, 'town.jobBoard', [rank, h('div', { class: 'cols' }, jobs.col), detail], 'menu.hintSingle');

  const zones = [{
    el: jobs.list,
    getItems: () => state.board.jobs.map((job) => ({
      left: jobTitle(job),
      right: state.job === job.id ? t('job.accepted') : undefined,
      job,
      onConfirm: () => { state.job = job.id; state.destination = job.dungeon; shell.say(t('msg.jobAccepted', { job: jobTitle(job) })); }
    }))
  }];

  new ZoneMenu(zones, {
    onFocus: (zi, item) => {
      if (!item) return;
      const j = item.job;
      const reward = rewardFor(j);
      const who = t('species.' + j.requester);
      detail.replaceChildren(
        portrait(j.requester, 72),
        h('div', {}, ...[
          h('p', {}, t('job.where', { name: t('place.' + j.dungeon), n: DUNGEON_BY_ID[j.dungeon].floors })),
          h('p', { class: 'note' }, t('job.about.' + j.type, { who })),
          h('p', {}, t('job.reward', { money: t('money.fmt', { n: reward.money }), item: t('item.' + reward.item) })),
          j.type === 'rescue' && openSpots(state.roster) > 0 ? h('p', { class: 'note' }, t('job.mayJoin', { who })) : null,
          h('p', { class: 'note' }, t('job.risk'))
        ].filter(Boolean)));
    },
    onCancel: () => { shell.remove(); onClose(); }
  });
}