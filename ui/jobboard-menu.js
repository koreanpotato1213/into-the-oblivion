// Job Board counter: pick 1 of 3 jobs. Accepting another job replaces the current one.
// Reward (money + 1 valuable) is only shown here; paying it out comes with the dungeon step.

import { state } from '../core/state.js';
import { t } from '../core/i18n.js';
import { h } from './dom.js';
import { ZoneMenu, createShell, column } from './zonemenu.js';
import { JOBS } from '../data/jobs.js';

export function openJobBoardMenu(ctx, onClose) {
  const jobs = column(t('job.pick'));
  const detail = h('div', { class: 'detail' });
  const shell = createShell(ctx, 'town.jobBoard', [h('div', { class: 'cols' }, jobs.col), detail], 'menu.hintSingle');

  const zones = [{
    el: jobs.list,
    getItems: () => JOBS.map((job) => ({
      left: t('job.' + job.id),
      right: state.job === job.id ? t('job.accepted') : undefined,
      job,
      onConfirm: () => { state.job = job.id; state.destination = job.dungeon; shell.say(t('msg.jobAccepted', { job: t('job.' + job.id) })); }
    }))
  }];

  new ZoneMenu(zones, {
    onFocus: (zi, item) => {
      if (!item) return;
      const j = item.job;
      detail.replaceChildren(
        h('p', {}, t('job.where', { name: t('place.' + j.dungeon), n: j.floor })),
        h('p', {}, t('job.reward', { money: t('money.fmt', { n: j.rewardMoney }), item: t('item.' + j.rewardItem) })));
    },
    onCancel: () => { shell.remove(); onClose(); }
  });
}
