// The team inside a dungeon: one companion on the field, the others on the bench. No DOM.
// run.team = [{ memberId, species, name, number, hp, maxHp, sanity, moves, focus, buffs, fainted }],
// run.active = index. Focus belongs to each companion's own moves.
// run.player holds only the position and facing of whoever is on the field.
// Everyone enters at full strength (the team is fully restored in the plaza).

import { BALANCE } from '../data/balance.js';
import { statsFor, newGrowth } from './growth.js';
import { teamMembers, copyNumber } from './roster.js';
import { log, emit } from './log.js';

const T = BALANCE.team;

export function partyFromRoster(roster) {
  return teamMembers(roster).map((m) => ({ memberId: m.id, species: m.species, name: m.name, number: copyNumber(roster, m.id), xp: m.xp, tree: { ...m.tree } }));
}

export function createTeam(party) {
  if (!Array.isArray(party) || party.length < 1 || party.length > T.size) throw new Error('team: needs 1 to ' + T.size + ' companions');
  return party.map((m) => {
    const s = statsFor(m.species, { ...newGrowth(), ...(m.xp ? { xp: m.xp } : {}), ...(m.tree ? { tree: m.tree } : {}) });
    return {
      memberId: m.memberId, species: m.species, name: m.name || '', number: m.number || 1,
      level: s.level, power: s.power, guard: s.guard, nerve: s.nerve,
      thresholdShift: s.thresholdShift, zeroLossMult: s.zeroLossMult, signature: s.signature,
      hp: s.maxHp, maxHp: s.maxHp,
      sanity: T.sanityMax,
      moves: s.moves, maxFocus: s.maxFocus, powerBonus: s.powerBonus,
      focus: { ...s.maxFocus },
      gained: 0,                // XP earned this run (added to the roster when it ends)
      buffs: {},                // { power|guard|shine|hush|wound: { amount, turns } }
      dread: 0,                 // Sanity loss carried over (hundredths), see mind.js
      warned: 0,                // the lowest Sanity stage already announced
      fainted: false
    };
  });
}
export const lead = (run) => run.team[run.active];

// A team passive's number while it is claimed, else allback.
export const hasPassive = (run, id) => run.passives.includes(id);
export const passiveValue = (run, id, key, fallback) => (hasPassive(run, id) ? BALANCE.growth.passives[id][key] : fallback);

// Power or Guard including any status move in effect.
export const statOf = (member, stat) => member[stat] + (member.buffs[stat] ? member.buffs[stat].amount : 0);

// Does this companion have its species' signature upgrade?
export const hasSignature = (member, species) => member.signature && member.species === species;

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
  const leaving = lead(run);
  run.active = index;
  // Folioworm's signature: Hush also covers the next one swapped in
  if (hasSignature(leaving, 'folioworm') && leaving.buffs.hush) lead(run).buffs.hush = { ...leaving.buffs.hush };
  log(run, 'log.swap', { who: who(lead(run)) });
  emit(run, 'swap');
  return { ok: true, turn: true };
}

// Benched companions slowly recover. Fainted ones do not.
export function benchRecovery(run) {
  run.team.forEach((m, i) => {
    if (i === run.active || m.fainted) return;
    const faster = passiveValue(run, 'warm_bench', 'recoveryMult', 1);
    // true on the turns a recovery falls due (a faster bench simply reaches them sooner)
    const due = (every) => Math.floor((run.turn * faster) / every) > Math.floor(((run.turn - 1) * faster) / every);
    if (due(T.bench.hpEvery)) m.hp = Math.min(m.maxHp, m.hp + T.bench.hp);
    if (due(T.bench.sanityEvery)) m.sanity = Math.min(T.sanityMax, m.sanity + T.bench.sanity);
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