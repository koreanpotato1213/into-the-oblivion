// The Plea Post: one job per dungeon. Pure: every change returns a new board.
// board = { jobs: [job, job, job], nextId, rank }

import { BALANCE } from '../data/balance.js';
import { JOB_TYPES, KEEPSAKES, REWARD_ITEM } from '../data/jobs.js';
import { DUNGEONS, DUNGEON_BY_ID } from '../data/dungeons.js';
import { SPECIES_BY_ID } from '../data/species.js';
import { Rng } from '../core/rng.js';
import { weightedPick } from './dungeon-gen.js';

// A new job for a dungeon. From the game seed and the job's number only.
export function createJob(seed, id, dungeon) {
  const rng = new Rng(seed).fork('job-' + id);
  const type = weightedPick(rng, BALANCE.jobs.typeWeights);
  const natives = Object.keys(DUNGEON_BY_ID[dungeon].enemyWeights[1]);
  const requester = rng.pick(natives);
  return {
    id, type, dungeon, requester,
    keepsake: type === 'retrieval' ? rng.pick(KEEPSAKES) : null,
    quarry: type === 'bounty' ? rng.pick(natives.filter((s) => s !== requester)) : null
  };
}

export function createBoard(seed, rank = 0) {
  return { jobs: DUNGEONS.map((d, i) => createJob(seed, i + 1, d.id)), nextId: DUNGEONS.length + 1, rank, bestRank: rank };
}

export const rewardFor = (job) => ({ money: BALANCE.jobs.reward[job.dungeon], item: REWARD_ITEM[job.dungeon] });

export const jobById = (board, id) => board.jobs.find((j) => j.id === id) || null;

// What a finished run does to the board. `job` is the job that was active in that run (or null);
// result is 'success', 'failure' or anything else (escaping keeps the job).
export function resolveJob(board, seed, job, result) {
  if (!job || (result !== 'success' && result !== 'failure')) return { board, rankChange: 0 };
  const rank = Math.max(0, board.rank + (result === 'success' ? BALANCE.rank.success : -BALANCE.rank.failure));
  const bestRank = Math.max(board.bestRank, rank);   // milestones, once reached, are kept
  if (job.story) return { board: { ...board, rank, bestRank }, rankChange: rank - board.rank };   // not one of the board's slots
  const jobs = board.jobs.map((j) => (j.id === job.id ? createJob(seed, board.nextId, job.dungeon) : j));
  return { board: { jobs, nextId: board.nextId + 1, rank, bestRank }, rankChange: rank - board.rank };
}

const isJob = (j) => !!j && Number.isInteger(j.id) && JOB_TYPES.includes(j.type) && !!DUNGEON_BY_ID[j.dungeon]
  && !!SPECIES_BY_ID[j.requester] && (j.type === 'retrieval' ? KEEPSAKES.includes(j.keepsake) : !j.keepsake)
  && (j.type === 'bounty' ? !!SPECIES_BY_ID[j.quarry] : !j.quarry);

export function isValidBoard(b) {
  return !!b && Array.isArray(b.jobs) && b.jobs.length === DUNGEONS.length && b.jobs.every(isJob)
    && Number.isInteger(b.nextId) && Number.isInteger(b.rank) && b.rank >= 0 && Number.isInteger(b.bestRank) && b.bestRank >= b.rank;
}