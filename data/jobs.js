// What Plea Post jobs are made of. Each job is generated (systems/jobs.js):
//   { id, type, dungeon, requester: speciesId, keepsake: id | null, quarry: speciesId | null }
// The goal waits on the last floor: rescue / retrieval - reach the marked spot; bounty - defeat the marked
// quarry; delivery - bring the parcel (it starts in your Satchel) to the requester; survey - explore most of it.
// A rescue's requester is stranded in the dungeon (one of its natives). A retrieval asks for a
// keepsake. Money comes from balance.js; the valuable reward is set here.

export const JOB_TYPES = Object.freeze(['rescue', 'retrieval', 'bounty', 'delivery', 'survey']);

// Things a retrieval can ask for (strings 'keepsake.<id>').
export const KEEPSAKES = Object.freeze(['compass', 'lantern', 'moon_charm', 'music_box', 'ribbon', 'spectacles']);

export const REWARD_ITEM = Object.freeze({
  blackwater_undercroft: 'faded_crownpiece',
  mutterstacks: 'faded_crownpiece',
  gloaming_carnival: 'starglass_shard'
});