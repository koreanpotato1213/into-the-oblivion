// Fear events and traps. No DOM. Each dungeon lists its events and numbers in data (balance.js), so
// new dungeons can mix them freely:
//   dark_rooms      some rooms are dark: short sight and extra Sanity loss inside   (Firefly Jar)
//   whispers        now and then a voice drains Sanity                              (Wax Stopples)
//   horror_enemies  the Forgotten walk the floors                                   (Steadfast Pin)
//   fear_traps      hidden: a big Sanity loss and one phantom
// A counter item blocks only its own event. All dice come from the run's seed.

import { BALANCE } from '../data/balance.js';
import { FORGOTTEN, FORGOTTEN_BY_ID } from '../data/forgotten.js';
import { roomIndexAt } from './grid.js';
import { log, emit } from './log.js';
import { lead, who, hasPassive } from './team.js';
import { loseSanity, spawnFearPhantom } from './mind.js';

export const WHISPER_LINES = 4;     // strings log.whisper.1 .. log.whisper.N

// Called for every new floor, after enemies and items are placed.
export function setupFloor(run, rng) {
  const { map, cfg } = run;
  const events = cfg.events || {};
  const taken = new Set([`${map.start.x},${map.start.y}`, `${map.stairs.x},${map.stairs.y}`]);
  for (const thing of [...run.enemies, ...run.items]) taken.add(`${thing.x},${thing.y}`);
  if (run.target) taken.add(`${run.target.x},${run.target.y}`);
  const others = map.rooms.map((r, i) => i).filter((i) => i !== map.startRoom);
  const freeTile = () => {
    for (let i = 0; i < 200; i++) {
      const r = map.rooms[rng.pick(others)];
      const x = rng.int(r.x, r.x + r.w - 1), y = rng.int(r.y, r.y + r.h - 1);
      if (!taken.has(`${x},${y}`)) { taken.add(`${x},${y}`); return { x, y }; }
    }
    return null;
  };

  // dark rooms: never the room you start in
  run.dark = [];
  if (events.dark_rooms) {
    const pool = others.slice();
    const count = Math.max(1, Math.round(map.rooms.length * events.dark_rooms.share));
    while (run.dark.length < count && pool.length) run.dark.push(pool.splice(rng.int(0, pool.length - 1), 1)[0]);
  }

  run.traps = [];
  const place = (type, range) => {
    const n = rng.int(range.min, range.max);
    for (let i = 0; i < n; i++) {
      const tile = freeTile();
      if (tile) run.traps.push({ x: tile.x, y: tile.y, type, spent: false });
    }
  };
  for (const [type, range] of Object.entries(cfg.traps || {})) place(type, range);
  if (events.fear_traps) place('fear_trap', events.fear_traps);

  if (events.horror_enemies) {
    const n = rng.int(events.horror_enemies.min, events.horror_enemies.max);
    for (let i = 0; i < n; i++) {
      const tile = freeTile();
      if (tile) run.enemies.push(createForgotten('f' + i, rng.pick(FORGOTTEN).id, tile.x, tile.y));
    }
  }

  run.whisperAt = events.whispers ? run.turn + rng.int(events.whispers.minGap, events.whispers.maxGap) : 0;
}

export function createForgotten(id, type, x, y) {
  const f = FORGOTTEN_BY_ID[type];
  return { id, type, x, y, hp: f.hp, maxHp: f.hp, focus: {}, sleep: 0, horror: true, seenOnce: false };
}

// Is the companion standing in a dark room?
export const inDarkRoom = (run) => {
  const room = roomIndexAt(run.map, run.player.x, run.player.y);
  return room >= 0 && run.dark.includes(room);
};
// (A dark room is dim and frightening but no longer hides anything, D-134. A Firefly Jar or Spot Shine keeps you calm in it.)
export const isBlinded = (run) => run.wards.firefly <= 0 && !lead(run).buffs.shine && inDarkRoom(run);

// A Sanity loss from one of the Forgotten (halved on a floor where a Steadfast Pin is worn).
export function forgottenLoss(run, amount) {
  return loseSanity(lead(run), run.wards.pinFloor === run.floor ? Math.ceil(amount / 2) : amount);
}

// Every turn, after the monsters have acted and sight is up to date.
export function fearTurn(run) {
  const events = run.cfg.events || {};
  const member = lead(run);
  if (member.hp <= 0) return;

  const dark = events.dark_rooms;
  if (dark && isBlinded(run) && run.turn % dark.lossEvery === 0) loseSanity(member, dark.loss);

  for (const e of run.enemies) {
    if (!e.horror || e.seenOnce || !run.visible[e.y * run.map.w + e.x]) continue;
    e.seenOnce = true;
    forgottenLoss(run, FORGOTTEN_BY_ID[e.type].sightLoss);
    log(run, 'log.forgottenSeen', { enemyKey: 'species.' + e.type });
    emit(run, 'dread');
  }

  const whispers = events.whispers;
  if (whispers && run.turn >= run.whisperAt) {
    const rng = run.rng.fork('whisper-' + run.rolls);
    run.rolls++;
    run.whisperAt = run.turn + rng.int(whispers.minGap, whispers.maxGap);
    if (run.wards.stopples <= 0 && !member.buffs.hush) {
      loseSanity(member, whispers.loss);
      log(run, 'log.whisper.' + rng.int(1, WHISPER_LINES));
      emit(run, 'whisper');
    }
  }
}

// The companion has stepped onto a tile. Returns the trap type that went off, or null.
export function springTrap(run, x, y) {
  const trap = run.traps.find((t) => t.x === x && t.y === y && !t.spent);
  if (!trap) return null;
  trap.spent = true;
  const fx = BALANCE.traps[trap.type];
  const member = lead(run);
  if (trap.type === 'fear_trap') {
    // Light Sleeper: the first fear trap of a floor frightens half as much
    const light = hasPassive(run, 'light_sleeper') && !run.sleeperUsed;
    run.sleeperUsed = true;
    const lost = loseSanity(member, light ? fx.sanity * BALANCE.growth.passives.light_sleeper.fearTrapMult : fx.sanity);
    log(run, 'log.trap.fear_trap', { who: who(member), n: lost });
    emit(run, 'dread');
    spawnFearPhantom(run);
  } else if (trap.type === 'slick_tile') {
    log(run, 'log.trap.slick_tile');
    emit(run, 'drop');
  } else if (trap.type === 'paper_snare') {
    run.player.held = fx.hold + 1;     // +1 because this turn's end also counts down
    log(run, 'log.trap.paper_snare', { n: fx.hold });
    emit(run, 'error');
  } else if (trap.type === 'ink_puddle') {
    const usable = member.moves.filter((id) => member.focus[id] > 0);
    if (usable.length) {
      const rng = run.rng.fork('ink-' + run.rolls);
      run.rolls++;
      const id = rng.pick(usable);
      const lost = Math.min(fx.focus, member.focus[id]);
      member.focus[id] -= lost;
      log(run, 'log.trap.ink_puddle', { moveKey: 'move.' + id, n: lost });
    } else log(run, 'log.trap.ink_dry');
    emit(run, 'error');
  } else if (trap.type === 'snap_rope') {
    member.hp -= fx.damage;
    run.lastDamage = { src: 'trap' };
    log(run, 'log.trap.snap_rope', { n: fx.damage });
    emit(run, 'damage');
  }
  return trap.type;
}
