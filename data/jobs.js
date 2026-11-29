// Job Board jobs. Titles are strings.js keys 'job.<id>'. Numbers come from balance.js.
// Reward = money + 1 valuable. Placeholder jobs until story and rescue jobs arrive.

import { BALANCE } from './balance.js';

const J = BALANCE.jobs;

export const JOBS = Object.freeze([
  Object.freeze({ id: 'lost_compass', floor: J.lost_compass.floor, rewardMoney: J.lost_compass.money, rewardItem: 'faded_crownpiece' }),
  Object.freeze({ id: 'stolen_lantern', floor: J.stolen_lantern.floor, rewardMoney: J.stolen_lantern.money, rewardItem: 'faded_crownpiece' }),
  Object.freeze({ id: 'moon_charm', floor: J.moon_charm.floor, rewardMoney: J.moon_charm.money, rewardItem: 'starglass_shard' })
]);

export const JOB_BY_ID = Object.freeze(Object.fromEntries(JOBS.map((j) => [j.id, j])));