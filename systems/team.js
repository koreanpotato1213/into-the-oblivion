// The team inside a dungeon: one companion on the field, the others on the bench. No DOM.
// run.team = [{ memberId, species, name, number, hp, maxHp, sanity, moves, focus, buffs, fainted }],
// run.active = index. Focus belongs to each companion's own moves.
// run.player holds only the position and facing of whoever is on the field.
// Everyone enters at full strength (the team is fully restored in the plaza).

import { BALANCE } from '../data/balance.js';
import { SPECIES_BY_ID } from '../data/species.js';
import { MOVES, knownMoves } from '../data/moves.js';
import { teamMembers, copyNumber } from './roster.js';
import { log, emit } from './log.js';

const T = BALANCE.team;

export function partyFromRoster(roster) {
  return teamMembers(roster).map((m) => ({ memberId: m.id, species: m.species, name: m.name, number: copyNumber(roster, m.id) }));
}

export function createTeam(party) {
  if (!Array.isArray(party) || party.length < 1 || party.length > T.size) throw new Error('team: needs 1 to ' + T.size + ' companions');
  return party.map((m) => ({
    memberId: m.memberId, species: m.species, name: m.name || '', number: m.number || 1,
    hp: SPECIES_BY_ID[m.species].hp, maxHp: SPECIES_BY_ID[m.species].hp,
    sanity: T.sanityMax,
    moves: knownMoves(m.species),
    focus: Object.fromEntries(knownMoves(m.species).map((id) => [id, MOVES[id].maxFocus])),
    buffs: {},                // { power|guard: { amount, turns } }
    dread: 0,                 // Sanity loss carried over (hundredths), see mind.js
    warned: 0,                // the lowest Sanity stage already announced
    fainted: false
  }));
}

export const lead = (run) => run.team[run.active];

// Power or Guard including any status move in effect.
export const statOf = (member, stat) => SPECIES_BY_ID[member.species][stat] + (member.buffs[stat] ? member.buffs[stat].amount : 0);

// Status move effects run out turn by turn, on the field or on the bench.
export function tickBuffs(run) {
  for (const m of run.team) {
    for (const stat of Object.keys(m.buffs)) if (--m.buffs[stat].turns <= 0) delete m.buffs[stat];
  }
}

// How a log line refers to a companion; the UI turns it into the shown name in the current language.
export const who = (member) => ({ species: member.species, name: member.name, number: member.number });

export const swapChoices = (run) => run.team.map((m, i) => i).filter((i) => i !== run.active && !run.team[i].fainted);

// Swapping is always allowed and costs the turn.
export function swapTo(run, index) {
  if (!swapChoices(run).includes(index)) {
    log(run, 'log.noSwap');
    emit(run, 'error');
    return { ok: false, turn: false, reason: 'no_swap' };
  }
  run.active = index;
  log(run, 'log.swap', { who: who(lead(run)) });
  emit(run, 'swap');
  return { ok: true, turn: true };
}

// Benched companions slowly recover. Fainted ones do not.
export function benchRecovery(run) {
  run.team.forEach((m, i) => {
    if (i === run.active || m.fainted) return;
    if (run.turn % T.bench.hpEvery === 0) m.hp = Math.min(m.maxHp, m.hp + T.bench.hp);
    if (run.turn % T.bench.sanityEvery === 0) m.sanity = Math.min(T.sanityMax, m.sanity + T.bench.sanity);
  });
}

// The companion on the field has fallen: the next one in team order steps in for free.
// Returns false when nobody is left.
export function replaceFainted(run) {
  const down = lead(run);
  down.hp = 0;
  down.fainted = true;
  log(run, 'log.faint', { who: who(down) });
  const order = run.team.map((m, i) => (run.active + 1 + i) % run.team.length);
  const next = order.find((i) => !run.team[i].fainted);
  if (next === undefined) return false;
  run.active = next;
  emit(run, 'faint');
  log(run, 'log.stepIn', { who: who(lead(run)) });
  return true;
}