// What Plea Post jobs are made of. Each job is generated (systems/jobs.js):
//   { id, type: 'rescue' | 'retrieval', dungeon, requester: speciesId, keepsake: id | null }
// A rescue's requester is stranded in the dungeon (one of its natives). A retrieval asks for a
// keepsake. Money comes from balance.js; the valuable reward is set here.

export const JOB_TYPES = Object.freeze(['rescue', 'retrieval']);

// Things a retrieval can ask for (strings 'keepsake.<id>').
export const KEEPSAKES = Object.freeze(['compass', 'lantern', 'moon_charm', 'music_box', 'ribbon', 'spectacles']);

export const REWARD_ITEM = Object.freeze({
  blackwater_undercroft: 'faded_crownpiece',
  mutterstacks: 'faded_crownpiece',
  gloaming_carnival: 'starglass_shard'
});