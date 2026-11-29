// Job Board jobs: one in each dungeon. The target lies on that dungeon's last floor; a job only
// counts there. Titles are strings.js keys 'job.<id>'. Reward = money + 1 valuable.

import { BALANCE } from './balance.js';

const J = BALANCE.jobs;

function def(id, dungeon, rewardItem) {
  return Object.freeze({ id, dungeon, floor: BALANCE.dungeons[dungeon].floors, rewardMoney: J[id].money, rewardItem });
}

export const JOBS = Object.freeze([
  def('lost_compass', 'blackwater_undercroft', 'faded_crownpiece'),
  def('stolen_lantern', 'mutterstacks', 'faded_crownpiece'),
  def('moon_charm', 'gloaming_carnival', 'starglass_shard')
]);

export const JOB_BY_ID = Object.freeze(Object.fromEntries(JOBS.map((j) => [j.id, j])));