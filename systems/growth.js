// Levels, skill points and team passives. Pure: every change returns new values.
// A companion keeps { xp, sp, tree: { moves, stats, mind } } (each 0-3 nodes bought).

import { BALANCE } from '../data/balance.js';
import { SPECIES_BY_ID } from '../data/species.js';
import { MOVES, MOVE_LIST, knownMoves } from '../data/moves.js';
import { BRANCHES, PASSIVE_IDS } from '../data/growth.js';

const G = BALANCE.growth;
const fail = (reason) => ({ ok: false, reason });

export const newGrowth = () => ({ xp: 0, sp: 0, tree: { moves: 0, stats: 0, mind: 0 } });

export function levelOf(xp) {
  let level = 1;
  while (level < G.maxLevel && xp >= G.xpForLevel[level - 1]) level++;
  return level;
}
// XP still needed for the next level, or 0 at the top.
export const xpToNext = (xp) => (levelOf(xp) >= G.maxLevel ? 0 : G.xpForLevel[levelOf(xp) - 1] - xp);

// How far along the current level is, from 0 to 1 (1 at the top level).
export function levelProgress(xp) {
  const level = levelOf(xp);
  if (level >= G.maxLevel) return 1;
  const from = level === 1 ? 0 : G.xpForLevel[level - 2];
  return (xp - from) / (G.xpForLevel[level - 1] - from);
}

const reached = (levels, level) => levels.filter((l) => level >= l).length;

// Everything a companion takes into the dungeon.
export function statsFor(species, growth = newGrowth()) {
  const base = SPECIES_BY_ID[species];
  const level = levelOf(growth.xp);
  const t = growth.tree;
  const T = G.tree;
  const moves = knownMoves(species, level);
  const own = MOVE_LIST.filter((m) => m.species === species).map((m) => m.id);   // [first, second, ...]
  const maxFocus = Object.fromEntries(moves.map((id) => [id, MOVES[id].maxFocus + (t.moves >= 2 && id === own[1] ? T.secondMoveFocus : 0)]));
  const powerBonus = t.moves >= 1 ? { [own[0]]: T.firstMovePower } : {};
  return {
    level, moves, maxFocus, powerBonus,
    maxHp: base.hp + G.hpPerLevel * (level - 1) + (t.stats >= 1 ? T.hp : 0),
    power: base.power + reached(G.powerLevels, level) + (t.stats >= 2 ? T.power : 0),
    guard: base.guard + reached(G.guardLevels, level) + (t.stats >= 3 ? T.guard : 0),
    nerve: base.nerve + (t.mind >= 1 ? T.nerve : 0),
    thresholdShift: t.mind >= 2 ? T.thresholdShift : 0,    // hallucinations start this much lower
    zeroLossMult: t.mind >= 3 ? T.zeroLossMult : 1,
    signature: t.moves >= 3
  };
}

// The next node of a branch: { tier: 1-3, cost } or null when it is complete.
export function nextNode(member, branch) {
  const have = member.tree[branch];
  return have >= G.nodeCosts.length ? null : { tier: have + 1, cost: G.nodeCosts[have] };
}

export function buyNode(member, branch) {
  if (!BRANCHES.includes(branch)) return fail('unknown_branch');
  const node = nextNode(member, branch);
  if (!node) return fail('branch_done');
  if (member.sp < node.cost) return fail('no_points');
  return { ok: true, member: { ...member, sp: member.sp - node.cost, tree: { ...member.tree, [branch]: node.tier } } };
}

export const skillPointsFor = (floors) => (floors >= G.longFloors ? G.skillPointsLong : G.skillPoints);

// ---- team passives: one free choice for each rank milestone ever reached ----
export const milestonesReached = (bestRank) => Math.floor(bestRank / G.passiveEvery);
export const choicesLeft = (bestRank, claimed) => Math.max(0, Math.min(PASSIVE_IDS.length, milestonesReached(bestRank)) - claimed.length);

export function claimPassive(claimed, id, bestRank) {
  if (!PASSIVE_IDS.includes(id)) return fail('unknown_passive');
  if (claimed.includes(id)) return fail('claimed');
  if (choicesLeft(bestRank, claimed) <= 0) return fail('no_choice');
  return { ok: true, passives: [...claimed, id] };
}

export const isValidGrowth = (m) => Number.isInteger(m.xp) && m.xp >= 0 && Number.isInteger(m.sp) && m.sp >= 0
  && !!m.tree && BRANCHES.every((b) => Number.isInteger(m.tree[b]) && m.tree[b] >= 0 && m.tree[b] <= G.nodeCosts.length);