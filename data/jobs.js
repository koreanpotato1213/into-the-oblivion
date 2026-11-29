// Job Board jobs. Titles are strings.js keys 'job.<id>'. Numbers come from balance.js.
// Reward = money + 1 valuable. Placeholder content (see DECISIONS D-017).

import { BALANCE } from './balance.js';

const J = BALANCE.jobs;

export const JOBS = Object.freeze([
  Object.freeze({ id: 'lost_compass', floor: J.lost_compass.floor, rewardMoney: J.lost_compass.money, rewardItem: 'gold_nugget' }),
  Object.freeze({ id: 'stolen_lantern', floor: J.stolen_lantern.floor, rewardMoney: J.stolen_lantern.money, rewardItem: 'gold_nugget' }),
  Object.freeze({ id: 'moon_charm', floor: J.moon_charm.floor, rewardMoney: J.moon_charm.money, rewardItem: 'shiny_gem' })
]);

export const JOB_BY_ID = Object.freeze(Object.fromEntries(JOBS.map((j) => [j.id, j])));
