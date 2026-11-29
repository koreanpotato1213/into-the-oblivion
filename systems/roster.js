// The companions you keep and the team you take down. Pure: every change returns a new roster.
//
// roster = { members: [{ id, species, name }], team: [memberId...] (first = starts on the field),
//            starterId, nextId, jobsDone, pendingJoin: [memberId...] (join scene not shown yet),
//            departed: [{ id, species, name }] (released: they live in Farlamp now),
//            lineups: [null | [memberId...]] (saved teams at the Lantern House) }

import { BALANCE } from '../data/balance.js';
import { SPECIES_BY_ID, STARTER_IDS } from '../data/species.js';
import { validateName } from './names.js';
import { newGrowth, isValidGrowth, skillPointsFor, buyNode } from './growth.js';

const T = BALANCE.team;
const fail = (reason) => ({ ok: false, reason });
const done = (roster) => ({ ok: true, roster });
const emptyLineups = () => Array(T.maxLineups).fill(null);

// Fills in fields that older saves do not have.
export const upgradeRoster = (r) => (r && Array.isArray(r.members)
  ? { ...r, departed: r.departed || [], lineups: r.lineups || emptyLineups(), members: r.members.map((m) => (m && m.tree ? m : { ...m, ...newGrowth() })) }
  : r);

export function createRoster(species) {
  if (!STARTER_IDS.includes(species)) throw new Error('not a starter: ' + species);
  return { members: [{ id: 1, species, name: '', ...newGrowth() }], team: [1], starterId: 1, nextId: 2, jobsDone: 0, pendingJoin: [], departed: [], lineups: emptyLineups() };
}

export const memberById = (roster, id) => roster.members.find((m) => m.id === id) || null;
export const teamMembers = (roster) => roster.team.map((id) => memberById(roster, id));
export const inTeam = (roster, id) => roster.team.includes(id);

// Unnamed copies of a species are numbered in joining order: 1 (shown without a number), 2, 3...
export function copyNumber(roster, id) {
  const me = memberById(roster, id);
  return roster.members.filter((m) => m.species === me.species && !m.name).findIndex((m) => m.id === id) + 1;
}

// speciesName is the translated species name.
export function labelFor({ name, number }, speciesName) {
  if (name) return name;
  return number > 1 ? `${speciesName} ${number}` : speciesName;
}

export function addToTeam(roster, id) {
  if (!memberById(roster, id)) return fail('unknown_member');
  if (inTeam(roster, id)) return fail('already_in_team');
  if (roster.team.length >= T.size) return fail('team_full');
  return done({ ...roster, team: [...roster.team, id] });
}

export function removeFromTeam(roster, id) {
  if (!inTeam(roster, id)) return fail('not_in_team');
  if (roster.team.length <= 1) return fail('team_min');
  return done({ ...roster, team: roster.team.filter((x) => x !== id) });
}

// The first team member starts on the field. Joins the team first if there is room.
export function makeLead(roster, id) {
  let r = roster;
  if (!inTeam(r, id)) {
    const added = addToTeam(r, id);
    if (!added.ok) return added;
    r = added.roster;
  }
  return done({ ...r, team: [id, ...r.team.filter((x) => x !== id)] });
}

// An empty name brings back the species name.
export function rename(roster, id, raw) {
  if (!memberById(roster, id)) return fail('unknown_member');
  const checked = validateName(raw, T.nameMax);
  if (!checked.ok) return fail(checked.reason);
  return done({ ...roster, members: roster.members.map((m) => (m.id === id ? { ...m, name: checked.name } : m)) });
}

// Spots kept free for the two starters that have not joined yet.
export const reservedSpots = (roster) => Math.max(0, T.joinAfterJobs.length - roster.jobsDone);
// How many new companions can still join. At 0 nobody asks and rescues pay the normal reward.
export const openSpots = (roster) => Math.max(0, T.rosterMax - roster.members.length - reservedSpots(roster));

// Someone new (not a starter). They keep their species name; nothing ever asks for a name.
export function addRecruit(roster, species) {
  if (!SPECIES_BY_ID[species]) return fail('unknown_member');
  if (openSpots(roster) <= 0) return fail('roster_full');
  const member = { id: roster.nextId, species, name: '', ...newGrowth() };
  return { ok: true, id: member.id, roster: { ...roster, members: [...roster.members, member], nextId: roster.nextId + 1 } };
}

// Releasing: the companion leaves to live in Farlamp. Your first companion stays with you.
export function release(roster, id) {
  const member = memberById(roster, id);
  if (!member) return fail('unknown_member');
  if (id === roster.starterId) return fail('protected');
  if (inTeam(roster, id) && roster.team.length <= 1) return fail('team_min');
  const departed = [...roster.departed, { id: member.id, species: member.species, name: member.name }].slice(-BALANCE.recruit.rememberDeparted);
  const without = (ids) => ids.filter((x) => x !== id);
  return done({
    ...roster,
    members: roster.members.filter((m) => m.id !== id),
    team: without(roster.team),
    pendingJoin: without(roster.pendingJoin),
    lineups: roster.lineups.map((l) => (l && without(l).length ? without(l) : null)),
    departed
  });
}

// Saved team line-ups.
export function saveLineup(roster, slot) {
  if (!(slot >= 0 && slot < T.maxLineups)) return fail('bad_slot');
  return done({ ...roster, lineups: roster.lineups.map((l, i) => (i === slot ? roster.team.slice() : l)) });
}
export function useLineup(roster, slot) {
  const lineup = roster.lineups[slot];
  if (!lineup) return fail('empty_lineup');
  return done({ ...roster, team: lineup.slice() });
}

// A successful job (cleared with an accepted job). After the 1st and 2nd, a starter you did not
// choose joins, in list order; it goes into the team if there is room. Never asks for a name.
export function recordJobSuccess(roster) {
  let r = { ...roster, jobsDone: roster.jobsDone + 1 };
  const turn = T.joinAfterJobs.indexOf(r.jobsDone);
  if (turn < 0) return { roster: r, joined: null };
  const chosen = memberById(r, r.starterId).species;
  const species = STARTER_IDS.filter((s) => s !== chosen)[turn];
  if (!species || r.members.length >= T.rosterMax) return { roster: r, joined: null };
  const member = { id: r.nextId, species, name: '', ...newGrowth() };
  r = { ...r, members: [...r.members, member], nextId: r.nextId + 1, pendingJoin: [...r.pendingJoin, member.id] };
  if (r.team.length < T.size) r = { ...r, team: [...r.team, member.id] };
  return { roster: r, joined: member.id };
}
// After a run: XP is kept whatever happened; a success gives skill points to everyone who went.
export function applyRunGrowth(roster, team, success, floors) {
  const points = success ? skillPointsFor(floors) : 0;
  const gained = new Map(team.map((m) => [m.memberId, m.gained]));
  return { ...roster, members: roster.members.map((m) => (gained.has(m.id) ? { ...m, xp: m.xp + gained.get(m.id), sp: m.sp + points } : m)) };
}

export const clearPendingJoin = (roster, id) => ({ ...roster, pendingJoin: roster.pendingJoin.filter((x) => x !== id) });

export function isValidRoster(r) {
  if (!r || !Array.isArray(r.members) || !Array.isArray(r.team) || !Array.isArray(r.pendingJoin)) return false;
  const ids = r.members.map((m) => m && m.id);
  return r.members.length >= 1 && r.members.length <= T.rosterMax
    && r.members.every((m) => m && Number.isInteger(m.id) && SPECIES_BY_ID[m.species] && typeof m.name === 'string' && validateName(m.name, T.nameMax).ok && isValidGrowth(m))
    && new Set(ids).size === ids.length
    && r.team.length >= 1 && r.team.length <= T.size && new Set(r.team).size === r.team.length && r.team.every((id) => ids.includes(id))
    && ids.includes(r.starterId) && Number.isInteger(r.nextId) && r.nextId > Math.max(...ids)
    && Number.isInteger(r.jobsDone) && r.jobsDone >= 0 && r.pendingJoin.every((id) => ids.includes(id))
    && Array.isArray(r.departed) && r.departed.length <= BALANCE.recruit.rememberDeparted && r.departed.every((m) => m && SPECIES_BY_ID[m.species])
    && Array.isArray(r.lineups) && r.lineups.length === T.maxLineups
    && r.lineups.every((l) => l === null || (Array.isArray(l) && l.length >= 1 && l.length <= T.size && new Set(l).size === l.length && l.every((id) => ids.includes(id))));
}
// Spend skill points on a companion's tree.
export function trainMember(roster, id, branch) {
  const member = memberById(roster, id);
  if (!member) return fail('unknown_member');
  const bought = buyNode(member, branch);
  if (!bought.ok) return bought;
  return done({ ...roster, members: roster.members.map((m) => (m.id === id ? bought.member : m)) });
}
