// The companions you keep and the team you take down. Pure: every change returns a new roster.
//
// roster = { members: [{ id, species, name }], team: [memberId...] (first = starts on the field),
//            starterId, nextId, jobsDone, pendingJoin: [memberId...] (join scene not shown yet) }

import { BALANCE } from '../data/balance.js';
import { SPECIES_BY_ID, STARTER_IDS } from '../data/species.js';
import { validateName } from './names.js';

const T = BALANCE.team;
const fail = (reason) => ({ ok: false, reason });
const done = (roster) => ({ ok: true, roster });

export function createRoster(species) {
  if (!STARTER_IDS.includes(species)) throw new Error('not a starter: ' + species);
  return { members: [{ id: 1, species, name: '' }], team: [1], starterId: 1, nextId: 2, jobsDone: 0, pendingJoin: [] };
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

// A successful job (cleared with an accepted job). After the 1st and 2nd, a starter you did not
// choose joins; it goes into the team if there is room. Never asks for a name.
export function recordJobSuccess(roster) {
  let r = { ...roster, jobsDone: roster.jobsDone + 1 };
  if (!T.joinAfterJobs.includes(r.jobsDone)) return { roster: r, joined: null };
  const species = STARTER_IDS.find((s) => !r.members.some((m) => m.species === s));
  if (!species || r.members.length >= T.rosterMax) return { roster: r, joined: null };
  const member = { id: r.nextId, species, name: '' };
  r = { ...r, members: [...r.members, member], nextId: r.nextId + 1, pendingJoin: [...r.pendingJoin, member.id] };
  if (r.team.length < T.size) r = { ...r, team: [...r.team, member.id] };
  return { roster: r, joined: member.id };
}

export const clearPendingJoin = (roster, id) => ({ ...roster, pendingJoin: roster.pendingJoin.filter((x) => x !== id) });

export function isValidRoster(r) {
  if (!r || !Array.isArray(r.members) || !Array.isArray(r.team) || !Array.isArray(r.pendingJoin)) return false;
  const ids = r.members.map((m) => m && m.id);
  return r.members.length >= 1 && r.members.length <= T.rosterMax
    && r.members.every((m) => m && Number.isInteger(m.id) && SPECIES_BY_ID[m.species] && typeof m.name === 'string' && validateName(m.name, T.nameMax).ok)
    && new Set(ids).size === ids.length
    && r.team.length >= 1 && r.team.length <= T.size && new Set(r.team).size === r.team.length && r.team.every((id) => ids.includes(id))
    && ids.includes(r.starterId) && Number.isInteger(r.nextId) && r.nextId > Math.max(...ids)
    && Number.isInteger(r.jobsDone) && r.jobsDone >= 0 && r.pendingJoin.every((id) => ids.includes(id));
}