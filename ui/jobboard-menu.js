// The Plea Post: the story job first, then one ordinary job for each open dungeon. Accepting another
// job replaces the current one. A finished or failed ordinary job is replaced by a new one; escaping
// keeps it. A failed story job stays.

import { state } from '../core/state.js';
import { t } from '../core/i18n.js';
import { h } from './dom.js';
import { ZoneMenu, createShell, column } from './zonemenu.js';
import { DUNGEON_BY_ID } from '../data/dungeons.js';
import { PLEAS, JOB_PLEAS, STORY_JOBS } from '../data/story.js';
import { rewardFor } from '../systems/jobs.js';
import { owns } from '../systems/roster.js';
import { storyJob, isUnlocked } from '../systems/story.js';
import { REWARD_ITEM } from '../data/jobs.js';
import { portrait } from './portrait.js';
import { rankMeter, dots, coins, itemRow } from './meters.js';
import { jobTitle } from './job-text.js';
import { pick, fillLine } from './story-lines.js';

export function openJobBoardMenu(ctx, onClose) {
  const jobs = column(t('job.pick'));
  const detail = h('div', { class: 'detail job-detail' });
  const rank = rankMeter(state.board);
  const shell = createShell(ctx, 'town.jobBoard', [rank, h('div', { class: 'cols' }, jobs.col), detail], 'menu.hintSingle');

  const story = storyJob(state.story);
  const list = () => [...(story ? [story] : []), ...state.board.jobs.filter((j) => isUnlocked(state.story, j.dungeon))];

  const zones = [{
    el: jobs.list,
    getItems: () => list().map((job) => ({
      left: (job.story ? t('job.storyTag') + ' ' : '') + jobTitle(job),
      cls: job.story ? 'story-job' : undefined,
      right: state.job === job.id ? t('job.accepted') : undefined,
      job,
      onConfirm: () => { state.job = job.id; state.destination = job.dungeon; shell.say(t('msg.jobAccepted', { job: jobTitle(job) })); }
    }))
  }];

  const show = (j) => {
    const reward = j.story ? { ...rewardFor({ dungeon: j.dungeon }), item: REWARD_ITEM[j.dungeon] } : rewardFor(j);
    const who = j.story ? '' : t('species.' + j.requester);
    const floors = DUNGEON_BY_ID[j.dungeon].floors;
    const place = h('p', {}, t('place.' + j.dungeon), ' ', dots(floors, floors, t('stat.floors', { n: floors })));
    const pay = h('p', { class: 'pay' }, coins(t('money.fmt', { n: reward.money })), itemRow([{ id: reward.item, qty: 1 }]));
    const words = j.story
      ? [place, h('p', { class: 'note' }, pick(STORY_JOBS[j.act - 1].about)), pay, h('p', { class: 'note' }, t('job.riskStory'))]
      : [place,
        h('p', { class: 'plea' }, '“' + fillLine(PLEAS[j.requester][j.type] || JOB_PLEAS[j.type], { requester: j.requester, keepsake: j.keepsake, quarry: j.quarry }) + '”'),
        h('p', { class: 'note' }, t('job.about.' + j.type, { who, quarry: j.quarry ? t('species.' + j.quarry) : '' })), pay,
        j.type === 'rescue' ? h('p', { class: 'note' }, t(owns(state.roster, j.requester) ? 'job.haveKind' : 'job.mayJoin', { who })) : null,
        h('p', { class: 'note' }, t('job.risk'))];
    detail.replaceChildren(portrait(j.story ? 'maud' : j.requester, 72), h('div', {}, ...words.filter(Boolean)));
  };

  new ZoneMenu(zones, {
    onFocus: (zi, item) => { if (item) show(item.job); },
    onCancel: () => { shell.remove(); onClose(); }
  });
}