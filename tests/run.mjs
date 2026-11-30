// Rules tests, no framework.   Run:  node tests/run.mjs        (Node 18 or newer; exits 1 on failure)
// The same file also runs in the browser: open http://localhost:8080/tests/run-browser.html
// Covers the game's pure modules (no DOM): inventory, presets, dungeon rules, determinism,
// the save and suspend save, names and settings.

const IN_NODE = typeof process !== 'undefined' && !!(process.versions && process.versions.node);

import { Rng } from '../core/rng.js';
import { BALANCE } from '../data/balance.js';
import { ITEMS, ITEM_BY_ID } from '../data/items.js';
import { createBoard, createJob, resolveJob, rewardFor, isValidBoard } from '../systems/jobs.js';
import { KEEPSAKES } from '../data/jobs.js';
import { addRecruit, release, owns, recruitableSpecies, companionsOut, saveLineup, useLineup, upgradeRoster } from '../systems/roster.js';
import { AT_HOME } from '../data/story.js';
import { TAKEN, takenScene, SCENES, STORY_JOBS, PLEAS, THANKS, VISITS, CAST } from '../data/story.js';
import { createStory, completeAct, dequeueScene, storyJob, unlockedDungeons, isFinished, isValidStory, rollVisitors } from '../systems/story.js';
import { acceptedJobOf } from '../systems/save.js';
import { newGrowth, levelOf, xpToNext, statsFor, buyNode, skillPointsFor, choicesLeft, claimPassive, milestonesReached } from '../systems/growth.js';
import { applyRunGrowth, trainMember, memberById } from '../systems/roster.js';
import { PASSIVE_IDS, SIGNATURE_SPECIES } from '../data/growth.js';
import { createTeam } from '../systems/team.js';
import { troubles } from '../systems/mind.js';
import { fearTurn, springTrap } from '../systems/fear.js';
import { damageEnemy } from '../systems/combat.js';
import * as inv from '../systems/inventory.js';
import * as prep from '../systems/prep.js';
import { createRun, startFloor, act, applyOutcome, runRng, reveal } from '../systems/run.js';
import { DUNGEONS, DUNGEON_BY_ID, dungeonConfig } from '../data/dungeons.js';
import { FORGOTTEN } from '../data/forgotten.js';
import { setupFloor, createForgotten, isBlinded } from '../systems/fear.js';
import { generateFloor, populateFloor } from '../systems/dungeon-gen.js';
import { bfs, roomIndexAt } from '../systems/grid.js';
import { serializeRun, deserializeRun } from '../systems/suspend.js';
import { snapshot, parseSave, loadPlan, applyLostRun, consumeSuspend } from '../systems/save.js';
import { validateName, cleanName } from '../systems/names.js';
import { defaultSettings, sanitizeSettings } from '../systems/settings.js';
import { createRoster, addToTeam, removeFromTeam, makeLead, rename, recordJobSuccess, clearPendingJoin, copyNumber, labelFor, isValidRoster } from '../systems/roster.js';
import { partyFromRoster, lead, swapChoices } from '../systems/team.js';
import { SPECIES, SPECIES_BY_ID, STARTER_IDS } from '../data/species.js';
import { SPRITES, KEEPER } from '../data/sprites.js';
import { TOWN } from '../data/town.js';
import { TALK } from '../data/story.js';
import { plazaCamera } from '../ui/plaza-view.js';
import { createMotion } from '../ui/motion.js';
import { ACTS } from '../systems/story.js';
import { MOVES, MOVE_LIST, CATEGORIES, knownMoves, attackMoves } from '../data/moves.js';
import { NATIVE_IDS } from '../data/species.js';
import { moveTiles, reaches } from '../systems/targeting.js';
import { hitDamage } from '../systems/combat.js';
import { chooseAttack } from '../systems/ai.js';
import { createWild } from '../systems/dungeon-gen.js';
import { statOf } from '../systems/team.js';
import { loseSanity, updateHallucinations, stageLevel, affects } from '../systems/mind.js';
import { targetAt } from '../systems/combat.js';
import { minimapView } from '../ui/minimap.js';
import { cameraFor } from '../ui/camera.js';
import { glitchEpisode } from '../ui/mind-fog.js';
import { compileTrack, noteHz } from '../systems/music.js';
import { TRACKS, SCENE_MUSIC } from '../data/music.js';
import { SFX } from '../data/sounds.js';

const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const ok = (cond, msg) => { if (!cond) throw new Error(msg || 'assertion failed'); };
const eq = (got, want, msg) => {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g !== w) throw new Error(`${msg || 'not equal'}\n     got  ${g}\n     want ${w}`);
};

const C = dungeonConfig('blackwater_undercroft');
const SLOTS = BALANCE.satchel.slots;
const BUYABLE = ITEMS.filter((i) => i.buy !== null);

function inventory({ satchel = [], storage = {}, wallet = 300, bank = 0 } = {}) {
  let s = inv.createInventory();
  for (const id of satchel) { const r = inv.add(s, id); if (!r.ok) throw new Error('setup: ' + r.reason); s = r.state; }
  return { ...s, storage: { ...storage }, wallet, bank };
}
const filled = (s) => s.satchel.filter((x) => x !== null);
const tally = (ids) => ids.reduce((o, id) => { o[id] = (o[id] || 0) + 1; return o; }, {});
function totals(s) {
  const t = tally(filled(s));
  for (const [id, n] of Object.entries(s.storage)) t[id] = (t[id] || 0) + n;
  return t;
}
const sortKeys = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
const byCatalogue = (a, b) => ITEMS.findIndex((i) => i.id === a.id) - ITEMS.findIndex((i) => i.id === b.id);
const preset = (...pairs) => pairs.map(([id, qty]) => ({ id, qty }));
function invariants(s, where) {
  ok(s.satchel.length === SLOTS, `${where}: the Satchel must stay ${SLOTS} slots`);
  ok(s.satchel.every((x) => x === null || ITEM_BY_ID[x]), `${where}: unknown item`);
  ok(Object.values(s.storage).every((n) => Number.isInteger(n) && n > 0), `${where}: bad storage count`);
  ok(Number.isInteger(s.wallet) && s.wallet >= 0 && Number.isInteger(s.bank) && s.bank >= 0, `${where}: negative money`);
}
const SOLO = partyFromRoster(createRoster('dolmoss'));       // 70 HP
function fullRoster(first = 'dolmoss') {
  let r = createRoster(first);
  r = recordJobSuccess(r).roster;
  return recordJobSuccess(r).roster;
}
const TRIO = () => partyFromRoster(fullRoster());
const BOARD = createBoard('tests');
const JOB_IN = (dungeon) => BOARD.jobs.find((j) => j.dungeon === dungeon);
// a run with the enemies removed, so the test controls what happens
function quiet(ids = [], seed = 'rules', opts = {}) {
  const run = createRun({ rng: new Rng(seed).fork('dungeon'), inventory: inventory({ satchel: ids, ...opts }), party: opts.party || SOLO, job: null });
  run.enemies = []; run.items = []; run.target = null; run.events.length = 0;
  run.traps = []; run.dark = []; run.whisperAt = 0;     // no fear events unless a test asks for them
  return run;
}
const enemy = (run, type, dx, dy, hp) => {
  const e = createWild(100 + run.enemies.length, type, run.player.x + dx, run.player.y + dy, C);
  if (hp) { e.hp = hp; e.maxHp = Math.max(hp, e.maxHp); }
  run.enemies.push(e); return e;
};

// ======================================================= items and inventory
test('items: the approved names only, no food, every item has both languages', () => {
  eq(ITEMS.map((i) => i.name.en), ['Mending Paste', 'Keen Drop', 'Keen Flask', 'Ember Knot', 'Hearth Brew', 'Keepsake Locket', 'Firefly Jar', 'Wax Stopples', 'Steadfast Pin', 'Home Thread', 'Flashpowder Twist', 'Nodding Powder', 'Sling Pebble', 'Faded Crownpiece', 'Starglass Shard']);
  ok(ITEMS.every((i) => /[가-힣]/.test(i.name.ko)), 'Korean names');
  ok(!ITEMS.some((i) => i.category === 'food'), 'food was removed with hunger');
});

test('inventory: the starting state', () => {
  const s = inv.createInventory();
  eq(s.satchel, Array(16).fill(null));
  eq([s.wallet, s.bank], [300, 0]);
  eq(sortKeys(s.storage), sortKeys({ mending_paste: 2, keen_drop: 2, ember_knot: 1, home_thread: 1, faded_crownpiece: 1 }));
});

test('inventory: a full Satchel blocks pickup, buying and withdrawing (and costs nothing)', () => {
  const full = inventory({ satchel: Array(SLOTS).fill('mending_paste'), wallet: 1000, storage: { keen_drop: 2 } });
  eq([inv.add(full, 'keen_drop').reason, inv.buy(full, 'keen_drop').reason, inv.withdraw(full, 'keen_drop').reason], ['satchel_full', 'satchel_full', 'satchel_full']);
  eq([full.wallet, full.storage.keen_drop], [1000, 2]);
  const run = quiet(Array(SLOTS).fill('mending_paste'));
  run.items.push({ x: run.player.x + 1, y: run.player.y, id: 'keen_drop' });
  act(run, { type: 'move', dir: 'right' });
  eq([run.items.length, run.log[run.log.length - 1].key, run.events.includes('full')], [1, 'log.satchelFull', true]);
});

test('inventory: defeat loses ALL Satchel items and ALL wallet money; storage and bank are safe', () => {
  const s = inventory({ satchel: ['mending_paste', 'keen_drop', 'faded_crownpiece'], wallet: 123, bank: 77, storage: { keen_flask: 1 } });
  const r = inv.loseAllOnDefeat(s);
  eq([filled(r.state).length, r.state.wallet, r.state.bank, r.state.storage], [0, 0, 77, { keen_flask: 1 }]);
  eq(r.lost, { items: ['mending_paste', 'keen_drop', 'faded_crownpiece'], money: 123 });
});

test('inventory: deposit/withdraw/transfers keep totals and never mutate input (3000 random ops)', () => {
  const rng = new Rng('inventory-fuzz');
  let s = inventory({ satchel: ['mending_paste', 'keen_drop'], storage: { mending_paste: 3, sling_pebble: 2 }, wallet: 600, bank: 100 });
  const ids = ITEMS.map((i) => i.id);
  for (let step = 0; step < 3000; step++) {
    const before = JSON.stringify(s), itemsBefore = totals(s);
    let want = { ...itemsBefore }, money = s.wallet + s.bank, r, label;
    const op = rng.int(0, 7);
    if (op === 0) { label = 'deposit'; r = inv.deposit(s, rng.int(0, SLOTS - 1)); }
    else if (op === 1) { label = 'withdraw'; r = inv.withdraw(s, rng.pick(ids)); }
    else if (op === 2) { label = 'depositMoney'; r = inv.depositMoney(s, rng.int(1, 200)); }
    else if (op === 3) { label = 'withdrawMoney'; r = inv.withdrawMoney(s, rng.int(1, 200)); }
    else if (op === 4) { label = 'add'; const id = rng.pick(ids); r = inv.add(s, id); if (r.ok) want[id] = (want[id] || 0) + 1; }
    else if (op === 5) { label = 'buy'; const id = rng.pick(ids); r = inv.buy(s, id); if (r.ok) { want[id] = (want[id] || 0) + 1; money -= ITEM_BY_ID[id].buy; } }
    else if (op === 6) { label = 'sellSatchel'; const slot = rng.int(0, SLOTS - 1); const id = s.satchel[slot]; r = inv.sell(s, 'satchel', slot); if (r.ok) { want[id]--; money += ITEM_BY_ID[id].sell; } }
    else { label = 'sellStorage'; const id = rng.pick(ids); r = inv.sell(s, 'storage', id); if (r.ok) { want[id]--; money += ITEM_BY_ID[id].sell; } }
    eq(JSON.stringify(s), before, `${label} mutated its input (step ${step})`);
    if (!r.ok) continue;
    invariants(r.state, `${label} ${step}`);
    for (const id of Object.keys(want)) if (want[id] === 0) delete want[id];
    eq(sortKeys(totals(r.state)), sortKeys(want), `${label}: item totals (step ${step})`);
    eq(r.state.wallet + r.state.bank, money, `${label}: money (step ${step})`);
    s = r.state;
  }
});

test('inventory: buying and selling use exactly the listed prices', () => {
  for (const item of ITEMS) {
    if (item.buy !== null) eq(5000 - inv.buy(inventory({ wallet: 5000 }), item.id).state.wallet, item.buy, `buy ${item.id}`);
    else eq(inv.buy(inventory({ wallet: 5000 }), item.id).reason, 'not_for_sale');
    eq(inv.sell(inventory({ satchel: [item.id], wallet: 0 }), 'satchel', 0).state.wallet, item.sell, `sell ${item.id}`);
  }
});

// ======================================================= presets
test('preset Apply: deposits valuables, non-preset items and surplus, then withdraws before buying', () => {
  const s = inventory({ satchel: ['faded_crownpiece', 'sling_pebble', 'mending_paste', 'mending_paste', 'mending_paste', 'mending_paste'], storage: { keen_drop: 2 }, wallet: 300 });
  const r = prep.applyPreset(s, preset(['mending_paste', 3], ['keen_drop', 2]));
  eq(sortKeys(tally(filled(r.state))), { keen_drop: 2, mending_paste: 3 });
  eq(sortKeys(r.state.storage), { faded_crownpiece: 1, mending_paste: 1, sling_pebble: 1 });
  eq([r.summary.bought.length, r.state.wallet], [0, 300]);
});

test('preset Apply: buys what is missing at shop prices, and warns when money is short', () => {
  const rich = prep.applyPreset(inventory({ wallet: 1000 }), preset(['mending_paste', 2], ['keen_flask', 1]));
  eq(rich.summary.spent, 2 * ITEM_BY_ID.mending_paste.buy + ITEM_BY_ID.keen_flask.buy);
  const wanted = preset(['mending_paste', 1], ['keen_flask', 1]);
  const poor = prep.applyPreset(inventory({ wallet: 100 }), wanted);
  eq(poor.summary.missing, [{ id: 'keen_flask', qty: 1, reason: 'not_enough_money' }]);
  eq(prep.shortfall(poor.state, wanted), [{ id: 'keen_flask', qty: 1 }]);
  const part = prep.applyPreset(inventory({ wallet: 90 }), preset(['mending_paste', 3]));
  eq([part.summary.bought.length, part.state.wallet, part.summary.missing[0].qty], [2, 90 - 2 * ITEM_BY_ID.mending_paste.buy, 1]);
});

test('preset Apply: never exceeds 16 slots (400 random cases incl. oversize presets)', () => {
  const rng = new Rng('preset-fuzz');
  const allIds = ITEMS.map((i) => i.id);
  const editable = ITEMS.filter((i) => i.category !== 'valuables').map((i) => i.id);
  for (let n = 0; n < 400; n++) {
    const sat = Array.from({ length: rng.int(0, SLOTS) }, () => rng.pick(allIds));
    const storage = {};
    ITEMS.forEach((i) => { if (rng.chance(0.5)) storage[i.id] = rng.int(1, 6); });
    const wallet = rng.int(0, 3000);
    const s = inventory({ satchel: sat, storage, wallet });
    const wanted = {};
    const size = rng.int(0, 22);
    for (let k = 0; k < size; k++) { const id = rng.pick(editable); wanted[id] = (wanted[id] || 0) + 1; }
    const items = Object.entries(wanted).map(([id, qty]) => ({ id, qty })).sort(byCatalogue);
    const r = prep.applyPreset(s, items);
    invariants(r.state, `case ${n}`);
    for (const [id, c] of Object.entries(tally(filled(r.state)))) ok(c <= (wanted[id] || 0), `case ${n}: extra ${id}`);
    eq(r.state.wallet, wallet - r.summary.spent, `case ${n}: wallet`);
    const count = (x) => Object.values(totals(x)).reduce((a, b) => a + b, 0);
    eq(count(r.state), count(s) + r.summary.bought.length, `case ${n}: items only appear by buying`);
    if (prep.presetTotal(items) > SLOTS) ok(filled(r.state).length === SLOTS || r.summary.missing.length > 0, `case ${n}: oversize`);
  }
  const over = prep.applyPreset(inventory({ storage: { mending_paste: 20, sling_pebble: 20 }, wallet: 99999 }), preset(['mending_paste', 12], ['sling_pebble', 10]));
  eq([filled(over.state).length, over.summary.missing, over.state.wallet], [16, [{ id: 'sling_pebble', qty: 6, reason: 'satchel_full' }], 99999]);
});

test('preset Apply: idempotent, equals doing it by hand; presets never hold valuables or exceed 16', () => {
  const s = inventory({ storage: { mending_paste: 3 }, wallet: 300 });
  const wanted = preset(['mending_paste', 3], ['sling_pebble', 2]);
  const once = prep.applyPreset(s, wanted);
  eq(prep.applyPreset(once.state, wanted).state, once.state);
  let hand = s;
  for (let i = 0; i < 3; i++) hand = inv.withdraw(hand, 'mending_paste').state;
  hand = inv.buy(inv.buy(hand, 'sling_pebble').state, 'sling_pebble').state;
  eq([once.state.satchel, once.state.storage, once.state.wallet], [hand.satchel, hand.storage, hand.wallet]);
  eq(prep.presetFromSatchel(inventory({ satchel: ['faded_crownpiece', 'mending_paste', 'mending_paste', 'keen_drop'] })), preset(['mending_paste', 2], ['keen_drop', 1]));
  eq(prep.adjustItem([], 'starglass_shard', 1, SLOTS).reason, 'not_allowed');
  eq(prep.adjustItem(preset(['mending_paste', SLOTS]), 'keen_drop', 1, SLOTS).reason, 'preset_full');
});

// ======================================================= dungeon
test('dungeon: 600 generated floors are valid (rooms, reachability, stairs, spawns, target on floor 3)', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const rng = new Rng('gen-' + seed);
    for (let floor = 1; floor <= 3; floor++) {
      const r = rng.fork('f' + floor);
      const map = generateFloor(r.fork('map'), C);
      const sp = populateFloor(map, r.fork('spawn'), C, floor, floor === C.targetFloor);
      const dist = bfs(map, map.start);
      ok(map.rooms.length >= 4 && map.rooms.length <= 6, 'rooms');
      ok(map.rooms.every((rm) => dist[(rm.y + (rm.h >> 1)) * map.w + rm.x + (rm.w >> 1)] >= 0), 'connected');
      ok(dist[map.stairs.y * map.w + map.stairs.x] >= 1 && map.stairsRoom !== map.startRoom, 'stairs');
      ok(sp.enemies.length >= C.enemiesMin && sp.enemies.length <= C.enemiesMax && sp.items.length >= C.itemsMin && sp.items.length <= C.itemsMax, 'spawns');
      ok(sp.enemies.every((e) => roomIndexAt(map, e.x, e.y) !== map.startRoom), 'start room clear');
      ok(sp.items.every((i) => ITEM_BY_ID[i.id]), 'loot ids');
      ok((floor === C.targetFloor) === (sp.target !== null), 'target');
    }
  }
});

// a run standing in the middle of an open hall, so every shape has room
function arena(species = 'dolmoss', seed = 'arena') {
  const run = quiet([], seed, { party: [{ memberId: 1, species }] });
  const w = 21, h = 15, tiles = new Uint8Array(w * h);
  const room = { x: 3, y: 2, w: 15, h: 11 };
  for (let y = room.y; y < room.y + room.h; y++) for (let x = room.x; x < room.x + room.w; x++) tiles[y * w + x] = 1;
  for (let x = 18; x < 21; x++) tiles[7 * w + x] = 1;                    // a corridor to the east
  run.map = { ...run.map, w, h, tiles, rooms: [room], stairs: { x: 4, y: 3 } };
  run.seen = new Uint8Array(w * h); run.visible = new Uint8Array(w * h).fill(1);
  Object.assign(run.player, { x: 10, y: 7, facing: 'right' });
  return run;
}
const spots = (tiles) => tiles.map((t) => `${t.x},${t.y}`).sort();
const skill = (run, id) => act(run, { type: 'skill', index: lead(run).moves.indexOf(id) });
const dealt = (list) => list.map((e) => e.maxHp - e.hp);
const sturdy = (run, type, dx, dy) => enemy(run, type, dx, dy, 500);

test('dungeon: no hunger; turns, Focus and no free attack', () => {
  const run = quiet();
  ok(!('hunger' in run.player), 'hunger is gone');
  eq([lead(run).hp, lead(run).moves, lead(run).moves.map((m) => lead(run).focus[m])], [70, ['pebble_jab', 'tumbledown', 'brace'], [16, 12, 6]]);
  for (let i = 0; i < 100; i++) act(run, { type: 'wait' });
  eq([lead(run).hp, run.outcome], [70, null], 'waiting does not hurt while Sanity lasts');
  lead(run).focus.pebble_jab = 0;
  const r = skill(run, 'pebble_jab');
  eq([r.ok, r.turn, r.reason], [false, false, 'no_focus']);
  eq(act(run, { type: 'skill', index: 3 }).reason, 'no_move', 'the 4th move is not learned yet');
  const near = arena(); const e = sturdy(near, 'clatterkey', 1, 0);
  const m = act(near, { type: 'move', dir: 'right' });
  eq([m.turn, e.hp], [false, 500], 'moving into an enemy never attacks');
  const turn = near.turn; act(near, { type: 'face', dir: 'up' });
  eq([near.player.facing, near.turn], ['up', turn], 'turning in place is free');
});

test('moves: 60 moves, the approved categories, and power x max Focus keeps to one budget', () => {
  const rules = BALANCE.moveRules;
  eq(MOVE_LIST.length, 60);
  ok(MOVE_LIST.every((m) => CATEGORIES.includes(m.category) && m.maxFocus > 0 && m.types.length === 0), 'shape');
  for (const m of MOVE_LIST.filter((x) => x.category !== 'status')) {
    const power = m.category === 'multi' ? m.power * rules.multiAverage : m.power;
    ok(Math.abs(power * m.maxFocus - rules.focusBudget) <= rules.focusBudget * rules.budgetTolerance + 1e-9, `${m.id}: ${power * m.maxFocus}`);
  }
  for (const s of SPECIES) {
    eq(MOVE_LIST.filter((m) => m.species === s.id).length, 4, s.id);
    eq(knownMoves(s.id).length, 3, s.id + ' knows 3 now');
    ok(attackMoves(s.id).length >= 2, s.id + ' can attack');
  }
});

test('damage: Power adds, Guard subtracts; Multi-hit adds a third per hit; never below 1', () => {
  eq([hitDamage(MOVES.pebble_jab, 4, 2), hitDamage(MOVES.pebble_jab, 0, 50), hitDamage(MOVES.crease_peck, 5, 1), hitDamage(MOVES.crease_peck, 5, 3), hitDamage(MOVES.droplet_spatter, 0, 4)], [11, 1, 5, 4, 1]);
});

test('targeting: Single and Multi-hit cover only the facing tile', () => {
  const run = arena();
  for (const cat of ['single', 'multi']) {
    eq(spots(moveTiles(run.map, run.player, 'right', cat)), ['11,7'], cat);
    eq(spots(moveTiles(run.map, run.player, 'up', cat)), ['10,6'], cat);
    eq(moveTiles(run.map, { x: 3, y: 2 }, 'left', cat), [], 'a wall');
  }
  const front = sturdy(run, 'folioworm', 1, 0), back = sturdy(run, 'folioworm', -1, 0);
  skill(run, 'pebble_jab');
  eq(dealt([front, back]), [9 + 4 - 3, 0]);
});

test('targeting: Surround covers all 8 tiles, walls excluded, each enemy once', () => {
  const run = arena();
  eq(spots(moveTiles(run.map, run.player, 'right', 'surround')), spots([[9, 6], [10, 6], [11, 6], [9, 7], [11, 7], [9, 8], [10, 8], [11, 8]].map(([x, y]) => ({ x, y }))));
  eq(moveTiles(run.map, { x: 3, y: 2 }, 'right', 'surround').length, 3, 'corner');
  const list = [sturdy(run, 'sobwing', 1, 1), sturdy(run, 'sobwing', -1, -1), sturdy(run, 'sobwing', 0, 1), sturdy(run, 'sobwing', 2, 0)];
  skill(run, 'tumbledown');
  eq(dealt(list), [16, 16, 16, 0]);
});

test('targeting: Line reaches 4 tiles, hits only the first enemy, and walls stop it', () => {
  const run = arena('origale');
  eq(spots(moveTiles(run.map, run.player, 'right', 'line')), ['11,7', '12,7', '13,7', '14,7']);
  eq(spots(moveTiles(run.map, { x: 10, y: 3 }, 'up', 'line')), ['10,2'], 'stops at the wall');
  const first = sturdy(run, 'sobwing', 3, 0), behind = sturdy(run, 'sobwing', 4, 0);
  skill(run, 'paper_dart');
  eq(dealt([first, behind]), [14, 0]);
  run.enemies = []; const far = sturdy(run, 'sobwing', 5, 0);
  skill(run, 'paper_dart');
  eq(dealt([far]), [0], 'out of range');
});

test('targeting: Room hits the whole room; in a corridor, floor within 2 walking steps', () => {
  const run = arena('patchmere');
  eq(moveTiles(run.map, run.player, 'right', 'room').length, 15 * 11 - 1);
  const list = [sturdy(run, 'sobwing', 7, 5), sturdy(run, 'sobwing', -7, -5)];
  Object.assign(list[0], { x: 17, y: 12 }); Object.assign(list[1], { x: 3, y: 2 });
  const outside = sturdy(run, 'sobwing', 9, 0);                       // x = 19, in the corridor
  skill(run, 'heavy_quiet');
  eq(dealt([...list, outside]), [12, 12, 0]);
  eq(spots(moveTiles(run.map, { x: 20, y: 7 }, 'left', 'room')), ['18,7', '19,7']);
});

test('Multi-hit: 2 to 5 hits from the seed, every count happens, the same seed repeats it', () => {
  const counts = new Set();
  const play = (seed) => {
    const run = arena('origale', seed); const e = sturdy(run, 'sobwing', 1, 0);
    const out = [];
    for (let i = 0; i < 8; i++) { const before = e.hp; lead(run).focus.crease_peck = 10; lead(run).hp = 999; skill(run, 'crease_peck'); out.push((before - e.hp) / hitDamage(MOVES.crease_peck, 5, 0)); }
    return out;
  };
  for (let i = 0; i < 30; i++) play('multi-' + i).forEach((n) => counts.add(n));
  eq([...counts].sort(), [2, 3, 4, 5]);
  eq(play('same'), play('same'));
});

test('status moves: Brace and Sharpen Folds last 5 turns without stacking; Lullaby restores Sanity', () => {
  const run = arena('dolmoss');
  skill(run, 'brace');
  eq(statOf(lead(run), 'guard'), 6);
  skill(run, 'brace');
  eq(statOf(lead(run), 'guard'), 6, 'no stacking');
  for (let i = 0; i < 4; i++) act(run, { type: 'wait' });
  eq(statOf(lead(run), 'guard'), 6, 'still active for the 5th turn');
  act(run, { type: 'wait' });
  eq(statOf(lead(run), 'guard'), 3);
  const bird = arena('origale'); skill(bird, 'sharpen_folds'); eq(statOf(lead(bird), 'power'), 8);
  const trio = quiet([], 'hum', { party: partyFromRoster(fullRoster('patchmere')) });
  trio.team.forEach((m) => { m.sanity = 50; });
  trio.team[2].fainted = true;
  skill(trio, 'lullaby_hum');
  eq([trio.team.map((m) => m.sanity), lead(trio).focus.lullaby_hum], [[65, 58, 50], 3]);
});

// ======================================================= wild monsters (their own moves)
test('wild: weaker HP, limited Focus for starting attack moves only', () => {
  for (const id of NATIVE_IDS) {
    const w = createWild(1, id, 0, 0, C);
    eq(w.hp, Math.floor(SPECIES_BY_ID[id].hp * C.wild.hpMult), id);
    eq(Object.keys(w.focus), attackMoves(id), id);
    ok(Object.entries(w.focus).every(([m, n]) => n === MOVES[m].maxFocus && MOVES[m].category !== 'status' && MOVES[m].level === 1), id);
  }
});

test('wild: attacks only when its move really reaches you on the map', () => {
  const pick = (type, dx, dy, setup) => { const run = arena(); const e = enemy(run, type, dx, dy); if (setup) setup(run, e); return chooseAttack(run, e); };
  // Smearling: Ink Spit (line), Smudge (single), Spatter Fit (multi)
  eq(pick('smearling', 4, 0), 'ink_spit', 'straight, 4 away');
  eq(pick('smearling', 0, -3), 'ink_spit', 'straight up too');
  eq(pick('smearling', 5, 0), null, 'too far');
  eq(pick('smearling', 2, 1), null, 'not in a straight line');
  eq(pick('smearling', 3, 0, (run) => enemy(run, 'sobwing', 1, 0)), null, 'another monster is in the way');
  eq(pick('smearling', 3, 0, (run) => { run.map.tiles[run.player.y * run.map.w + run.player.x + 2] = 0; }), null, 'a wall is in the way');
  eq(pick('smearling', 1, 1), null, 'diagonal: none of these reach');
  eq(pick('sobwing', 1, 1), 'wet_flutter', 'Surround reaches diagonally');
  eq(pick('sobwing', 2, 0), null, 'but not 2 away');
  // Folioworm: Page Lash (line), Loose Pages (room)
  eq(pick('folioworm', 6, 4), 'loose_pages', 'same room');
  eq(pick('folioworm', 9, 0), null, 'in the corridor, outside the room');
  eq(reaches(arena().map, { x: 20, y: 7 }, { x: 18, y: 7 }, 'room', () => false) !== null, true, 'corridor: 2 steps');
  eq(reaches(arena().map, { x: 20, y: 7 }, { x: 17, y: 7 }, 'room', () => false), null, 'corridor: 3 steps is too far');
});

test('wild: picks the best move with Focus left, spends it, and with none left can only follow', () => {
  const run = arena(); const e = enemy(run, 'smearling', 1, 0);
  eq(chooseAttack(run, e), 'smudge', 'highest average damage next to you');
  const before = lead(run).hp;
  act(run, { type: 'wait' });
  const expected = Math.floor(Math.max(1, 16 + 5 - 3) * C.wild.damageMult);
  eq([before - lead(run).hp, e.focus.smudge], [expected, 8]);
  Object.keys(e.focus).forEach((m) => { e.focus[m] = 0; });
  Object.assign(e, { x: run.player.x + 5 });
  const hp = lead(run).hp;
  for (let i = 0; i < 8; i++) act(run, { type: 'wait' });
  eq([lead(run).hp, Math.abs(e.x - run.player.x), chooseAttack(run, e)], [hp, 1, null], 'walks up and stays harmless');
});

test('wild: Brace lowers the damage taken; sleeping monsters do not attack', () => {
  const hit = (brace) => { const run = arena(); if (brace) lead(run).buffs.guard = { amount: 3, turns: 9 }; enemy(run, 'smearling', 1, 0); const h = lead(run).hp; act(run, { type: 'wait' }); return h - lead(run).hp; };
  ok(hit(true) < hit(false), 'guard');
  const run = arena(); const e = enemy(run, 'folioworm', 3, 3); e.sleep = 2;
  act(run, { type: 'wait' }); act(run, { type: 'wait' });
  eq(lead(run).hp, 70);
});
test('dungeon: item effects', () => {
  const run = quiet(['mending_paste', 'keen_drop', 'keen_flask', 'flashpowder_twist', 'nodding_powder', 'sling_pebble', 'faded_crownpiece']);
  lead(run).hp = 20; act(run, { type: 'use', slot: 0 }); eq(lead(run).hp, 50);
  lead(run).focus.pebble_jab = 2;
  eq(act(run, { type: 'use', slot: 1 }).needs, 'move');
  act(run, { type: 'use', slot: 1, move: 'pebble_jab' }); eq(lead(run).focus.pebble_jab, 12);
  lead(run).focus = { pebble_jab: 1, tumbledown: 1, brace: 0 }; act(run, { type: 'use', slot: 2 }); eq(lead(run).focus, { pebble_jab: 16, tumbledown: 12, brace: 6 });
  let e = enemy(run, 'clatterkey', 0, 1, 80); run.player.facing = 'down';
  act(run, { type: 'use', slot: 3 }); eq(e.hp, 50);
  run.enemies = []; e = enemy(run, 'sobwing', 1, 0); act(run, { type: 'use', slot: 4 }); eq(e.sleep, 4);
  run.enemies = []; e = enemy(run, 'sobwing', 2, 0); run.player.facing = 'right';
  act(run, { type: 'throw', slot: 5 }); eq([e.hp, run.inventory.satchel.includes('sling_pebble')], [e.maxHp - 10, false]);
  eq(act(run, { type: 'use', slot: 6 }).ok, false);
  const out = quiet(['home_thread', 'mending_paste']); act(out, { type: 'use', slot: 0 });
  eq([out.outcome, out.inventory.satchel.includes('mending_paste')], ['escaped', true]);
});

test('dungeon: the Ember Knot triggers before you fall (stay in at 50% HP), once', () => {
  const run = quiet(['ember_knot']);
  lead(run).hp = 1; enemy(run, 'fraycoil', 1, 0);
  act(run, { type: 'wait' });
  eq([run.outcome, lead(run).hp, run.inventory.satchel.includes('ember_knot')], [null, 35, false]);
  lead(run).hp = 1; act(run, { type: 'wait' });
  eq([run.outcome, run.cause], ['defeat', { src: 'enemy', type: 'fraycoil' }]);
});

test('dungeon: stairs, target and outcomes (job reward to wallet and Keeping House)', () => {
  let run = quiet(); startFloor(run, 3); run.enemies = []; run.items = [];
  run.target = { x: run.player.x - 1, y: run.player.y }; run.map.stairs = { x: run.player.x + 1, y: run.player.y };
  act(run, { type: 'move', dir: 'right' }); eq(run.outcome, null);
  for (const dir of ['left', 'left', 'right', 'right']) act(run, { type: 'move', dir });
  eq([run.targetTaken, run.outcome], [true, 'cleared']);
  run = quiet(['mending_paste']); run.job = JOB_IN('blackwater_undercroft'); run.outcome = 'cleared';
  const o = applyOutcome(run);
  eq([o.inventory.wallet, o.inventory.storage.faded_crownpiece, o.inventory.satchel[0]], [300 + rewardFor(run.job).money, 1, 'mending_paste']);
  run = quiet(['mending_paste'], 'x', { wallet: 80 }); run.outcome = 'defeat';
  const d = applyOutcome(run);
  eq([filled(d.inventory).length, d.inventory.wallet, d.result.lost.items], [0, 0, ['mending_paste']]);
});

// ======================================================= determinism
const picture = (run) => JSON.stringify([run.floor, Array.from(run.map.tiles).join(''), run.map.stairs, run.enemies, run.items, run.target, run.traps, run.dark, run.whisperAt]);

test('determinism: same seed and entry number give the same dungeon; each entry is a new layout', () => {
  const make = (seed, n) => createRun({ rng: runRng(new Rng(seed), n), inventory: inv.createInventory(), party: SOLO });
  for (const seed of ['alpha', '12345', '테스트']) {
    eq(picture(make(seed, 3)), picture(make(seed, 3)));
    ok(picture(make(seed, 1)) !== picture(make(seed, 2)), 'next entry must differ');
  }
  const a = make('s', 1), b = make('s', 1);
  act(a, { type: 'wait' }); startFloor(a, 2); startFloor(b, 2);
  eq(Array.from(a.map.tiles), Array.from(b.map.tiles), 'floors do not depend on how you played');
});

// ======================================================= suspend save
function randomAction(rng) {
  const k = rng.int(0, 9);
  if (k === 5 && rng.int(0, 1)) return { type: 'swap', to: rng.int(0, 2) };
  if (k === 9 && rng.int(0, 1)) return { type: 'recruit', accept: rng.chance(0.5) };
  if (k < 6) return { type: 'move', dir: rng.pick(['up', 'down', 'left', 'right']) };
  if (k === 6) return { type: 'skill', index: rng.int(0, 2) };
  if (k === 7) return { type: 'skill', index: rng.int(0, 2) };
  if (k === 8) return { type: 'use', slot: rng.int(0, 4), move: 'pebble_jab' };
  return { type: 'wait' };
}

test('suspend save: a restored run behaves exactly like the original (30 runs, incl. later floors)', () => {
  for (let n = 0; n < 30; n++) {
    const original = createRun({ rng: runRng(new Rng('suspend-' + n), 1), inventory: inventory({ satchel: ['mending_paste', 'keen_drop', 'ember_knot', 'nodding_powder', 'sling_pebble'] }), party: TRIO(), job: BOARD.jobs[n % 3], dungeon: BOARD.jobs[n % 3].dungeon, recruitable: [...NATIVE_IDS] });
    if (n % 2) original.team.forEach((m) => { m.sanity = 35; });
    const rng = new Rng('actions-' + n);
    for (let i = 0; i < 40 && !original.outcome; i++) act(original, randomAction(rng));
    const text = JSON.stringify(serializeRun(original));
    const restored = deserializeRun(JSON.parse(text), { cfgFor: dungeonConfig });
    eq(JSON.stringify(serializeRun(restored)), text, 'round trip');
    eq(restored.job && restored.job.id, original.job && original.job.id);
    const more = new Rng('more-' + n);
    for (let i = 0; i < 150 && !original.outcome; i++) { const a = randomAction(more); act(original, a); act(restored, a); }
    if (!original.outcome) { startFloor(original, Math.min(3, original.floor + 1)); startFloor(restored, Math.min(3, restored.floor + 1)); }
    eq(JSON.stringify(serializeRun(restored)), JSON.stringify(serializeRun(original)), `run ${n} diverged`);
  }
});

test('suspend save: damaged data is rejected', () => {
  for (const bad of [null, {}, { v: 1 }, { v: 2 }, { v: 8 }, { v: 8, team: [] }]) {
    let threw = false;
    try { deserializeRun(bad, { cfgFor: dungeonConfig }); } catch (e) { threw = true; }
    ok(threw, 'should throw for ' + JSON.stringify(bad));
  }
});

// ======================================================= the save slot
const game = () => ({ name: '지우', seed: 'abc', runCount: 4, destination: 'mutterstacks', board: createBoard('abc', 20), story: { act: 4, queue: [] }, visitors: [], passives: ['warm_bench'], roster: fullRoster('origale'), inventory: inventory({ satchel: ['keen_drop'], storage: { mending_paste: 2 }, wallet: 210, bank: 50 }), job: 3, presets: [{ name: 'Long', items: preset(['mending_paste', 3]) }, null, null], lastRun: { items: preset(['keen_drop', 1]) } });

test('save: round trip keeps everything', () => {
  const g = game();
  const back = parseSave(JSON.stringify(snapshot(g)));
  for (const k of Object.keys(g)) eq(back[k], g[k], k);
  ok(back.roster.members.length === 3, 'companions saved');
  eq([back.runInProgress, back.suspend, loadPlan(back)], [false, null, 'town']);
});

test('save: nothing or damaged data means no save; unknown items are refused', () => {
  const good = snapshot(game());
  for (const bad of [null, '', '{', '"x"', JSON.stringify({ ...good, v: 99 }), JSON.stringify({ ...good, runCount: -1 }), JSON.stringify({ ...good, inventory: { ...good.inventory, satchel: ['nope', ...good.inventory.satchel.slice(1)] } }), JSON.stringify({ ...good, inventory: { ...good.inventory, wallet: -5 } })]) {
    eq(parseSave(bad), null, String(bad).slice(0, 60));
  }
  const odd = parseSave(JSON.stringify({ ...good, job: 'gone', presets: [{ name: 'x', items: [{ id: 'nope', qty: 1 }] }] }));
  eq([odd.job, odd.presets[0].items, odd.presets.length], [null, [], 3]);
  eq(loadPlan(null), null);
});

test('save: run in progress without a suspend save counts as a failed run; suspend resumes once', () => {
  const entered = parseSave(JSON.stringify(snapshot(game(), { runInProgress: true })));
  eq(loadPlan(entered), 'lost');
  const lost = applyLostRun(entered);
  eq([filled(lost.save.inventory).length, lost.save.inventory.wallet, lost.save.inventory.bank, lost.save.inventory.storage, lost.lost, loadPlan(lost.save)],
    [0, 0, 50, { mending_paste: 2 }, { items: ['keen_drop'], money: 210, failedJob: null, rankChange: 0 }, 'town']);
  const suspended = parseSave(JSON.stringify(snapshot(game(), { runInProgress: true, suspend: { v: 8 } })));
  const stale = parseSave(JSON.stringify(snapshot(game(), { runInProgress: true, suspend: { v: 2 } })));
  eq([stale.suspend, stale.runInProgress, loadPlan(stale)], [null, false, 'town'], 'a run suspended by an older version is dropped without penalty');
  eq(loadPlan(suspended), 'resume');
  const used = consumeSuspend(suspended);
  eq([used.suspend, used.runInProgress, loadPlan(used)], [null, true, 'lost'], 'after loading, only "Save and quit" can keep the run');
});

// ======================================================= names and settings
test('names: Korean and English accepted, length limit, empty allowed, other characters refused', () => {
  const max = BALANCE.names.playerMax;
  eq(validateName('  지우  ', max), { ok: true, name: '지우' });
  eq(validateName('Mina   Park', max).name, 'Mina Park');
  eq(validateName('', max), { ok: true, name: '' });
  eq(validateName('ㅋㅋ7', max).ok, true);
  eq(validateName('가나다라마바사아자차', max).ok, true);
  eq(validateName('가나다라마바사아자차카', max).reason, 'too_long');
  eq([validateName('<b>', max).reason, validateName('abc!', max).reason, validateName('名前', max).reason], ['bad_chars', 'bad_chars', 'bad_chars']);
  eq(cleanName(null), '');
});

test('settings: defaults follow the browser language; bad stored values are ignored', () => {
  const ko = defaultSettings('ko-KR'), en = defaultSettings('fr-FR');
  eq([ko.lang, en.lang, ko.showControls, ko.reduceDistortion], ['ko', 'en', true, false]);
  const s = sanitizeSettings({ lang: 'xx', master: 99, music: -3, sfx: 2.5, textSpeed: 'warp', showControls: 'yes', reduceDistortion: true }, en);
  eq([s.lang, s.master, s.music, s.sfx, s.textSpeed, s.showControls, s.reduceDistortion], ['en', 10, 0, en.sfx, 'normal', true, true]);
});

// ======================================================= music and sound data
test('music: note pitches, rests and bad input', () => {
  eq([noteHz('A4'), Math.round(noteHz('A3')), Math.round(noteHz('C4'))], [440, 220, 262]);
  const m = compileTrack({ bpm: 60, voices: [{ notes: 'A4:2 -:2 | x:4' }] });
  eq([m.stepSeconds, m.steps, m.events.map((e) => [e.step, e.len, e.hz])], [0.5, 8, [[0, 2, 440], [4, 4, null]]]);
  for (const bad of ['H4:1', 'A4', 'A4:0']) {
    let threw = false;
    try { compileTrack({ bpm: 60, voices: [{ notes: bad }] }); } catch (e) { threw = true; }
    ok(threw, 'should reject ' + bad);
  }
});

test('music: every track compiles (voices equal length) and every screen maps to a track or silence', () => {
  for (const [name, track] of Object.entries(TRACKS)) {
    const m = compileTrack(track);
    ok(m.steps === 64 || m.steps === 48, `${name}: ${m.steps} steps`);   // 48 = the waltz
    ok(m.events.length >= 15 && m.events[0].step === 0, `${name}: events`);
  }
  eq(Object.keys(SCENE_MUSIC), ['title', 'name', 'starter', 'town', 'prep', 'dungeon', 'results', 'lost', 'taken', 'story']);
  ok(Object.values(SCENE_MUSIC).every((n) => n === null || TRACKS[n]), 'unknown track');
  ok(DUNGEONS.every((d) => TRACKS[d.music]) && new Set(DUNGEONS.map((d) => d.music)).size === 3, 'each dungeon has its own cue');
});

test('sounds: every effect is short and well formed', () => {
  for (const [name, parts] of Object.entries(SFX)) {
    ok(parts.every((n) => n.d > 0 && n.at >= 0 && n.at + n.d <= 1 && n.v > 0 && n.v <= 1 && n.f > 0 && n.f2 > 0), name);
  }
});

// ======================================================= companions
test('species: three starters and six natives, numbers from balance.js, no types yet', () => {
  eq(STARTER_IDS, ['dolmoss', 'origale', 'patchmere']);
  eq(SPECIES.map((s) => s.hp), [70, 52, 62, 50, 42, 60, 48, 66, 54, 64, 58, 46, 56, 44, 52]);
  ok(SPECIES.every((s) => s.types.length === 0), 'types');
  eq(NATIVE_IDS.length, 12);
});

const ALL_SPRITES = () => ({ ...SPRITES, 'keeper:down': KEEPER.down, 'keeper:up': KEEPER.up, 'keeper:right': KEEPER.right });

test('sprites: everyone has pixel art at the size DESIGN.md gives', () => {
  const small = ['murkglim', 'sobwing', 'smearling', 'fraycoil', 'valvesnail', 'quillbur', 'waxwick', 'stubbin', 'unstrung'];
  const needed = [...SPECIES.map((s) => s.id), ...FORGOTTEN.map((x) => x.id), ...Object.keys(CAST)];
  eq(needed.filter((id) => !SPRITES[id]), [], 'missing');
  for (const [id, sp] of Object.entries(ALL_SPRITES())) eq(sp.rows.length, small.includes(id) ? 16 : 24, id);
});

test('sprites: every frame is square, uses only its palette, and the animations really move', () => {
  for (const [id, sp] of Object.entries(ALL_SPRITES())) {
    const size = sp.rows.length;
    const frames = [sp.rows, ...sp.frames.idle, ...sp.frames.walk];
    for (const rows of frames) {
      ok(rows.length === size, `${id}: ${rows.length} rows`);
      rows.forEach((row, y) => ok(row.length === size && [...row].every((ch) => ch === '.' || sp.palette[ch]), `${id} row ${y}: "${row}"`));
    }
    eq([sp.frames.idle.length, sp.frames.walk.length], [2, 4], id);
    ok(sp.frames.idle[0].join() !== sp.frames.idle[1].join(), id + ': idle moves');
    ok(new Set(sp.frames.walk.map((r) => r.join())).size >= 3, id + ': walk has two different steps');
  }
});

test('sprites: no two characters share a picture, and the approved colours are used', () => {
  eq(new Set(Object.values(ALL_SPRITES()).map((s) => s.rows.join())).size, Object.keys(ALL_SPRITES()).length);
  const has = (id, ...colours) => colours.every((c) => Object.values(ALL_SPRITES()[id].palette).includes(c));
  ok(has('dolmoss', '#8d8a94', '#6f9a4a', '#ffb347') && has('murkglim', '#b9c9c4', '#c97f8e', '#7df2d0') && has('sobwing', '#6d7f99', '#8fd3ff') && has('folioworm', '#e5cf9a', '#a4432f') && has('smearling', '#2e2750', '#f2ead8') && has('clatterkey', '#a8b0b8', '#c7463c', '#e6b84f') && has('fraycoil', '#8e4a7e', '#f0d9b5', '#d4a24c') && has('smiling_steward', '#3a3346', '#e9e2d0', '#b3374a') && has('unstrung', '#c9b59a', '#6b4a56') && has('keeper:down', '#3b4a6b', '#ffc65c', '#8a5a3c'), 'DESIGN palettes');
});

test('square: with the townsfolk standing there, every place can still be reached', () => {
  const solid = (x, y) => x < 0 || y < 0 || x >= TOWN.cols || y >= TOWN.rows || TOWN.counters.some((c) => x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h) || TOWN.npcs.some((n) => n.x === x && n.y === y);
  const seen = new Set([`${TOWN.start.x},${TOWN.start.y}`]);
  const queue = [TOWN.start];
  while (queue.length) {
    const p = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = p.x + dx, y = p.y + dy;
      if (!solid(x, y) && !seen.has(`${x},${y}`)) { seen.add(`${x},${y}`); queue.push({ x, y }); }
    }
  }
  const beside = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`));
  for (const c of TOWN.counters) ok(beside(c.x, c.y) || beside(c.x + 1, c.y), c.id);
  for (const n of TOWN.npcs) ok(!solid(n.x + 0, n.y + 1) && beside(n.x, n.y), n.id + ' can be talked to');
  eq(TOWN.npcs.map((n) => n.id), ['maud', 'odile', 'bram', 'isolde', 'corwen']);
  ok(TOWN.npcs.every((n) => TALK[n.id].length === ACTS + 1 && TALK[n.id].every((l) => l.en && /[가-힣]/.test(l.ko) && l.speaker === n.id)), 'a line for each act and after');
});

test('square camera: follows the Keeper and stops at the edges of the scenery', () => {
  const left = plazaCamera({ x: 0, y: 0 }), right = plazaCamera({ x: TOWN.cols - 1, y: TOWN.rows - 1 }), mid = plazaCamera({ x: 10, y: 7 });
  ok(left.x < mid.x && mid.x < right.x && left.y <= mid.y && mid.y <= right.y, JSON.stringify([left, mid, right]));
  eq(plazaCamera({ x: -50, y: -50 }), plazaCamera({ x: -90, y: -90 }), 'clamped');
  ok(plazaCamera({ x: 10.5, y: 7 }).x > mid.x, 'glides between tiles');
});
test('roster: the other two join after the 1st and 2nd successful jobs, in order, without a name', () => {
  for (const [first, others] of [['dolmoss', ['origale', 'patchmere']], ['origale', ['dolmoss', 'patchmere']], ['patchmere', ['dolmoss', 'origale']]]) {
    let r = createRoster(first);
    eq([r.members.length, r.team], [1, [1]]);
    const a = recordJobSuccess(r), b = recordJobSuccess(a.roster), c = recordJobSuccess(b.roster);
    eq(b.roster.members.map((m) => m.species), [first, ...others]);
    eq(b.roster.members.map((m) => m.name), ['', '', '']);
    eq([a.joined, b.joined, c.joined, c.roster.members.length, c.roster.team, c.roster.jobsDone], [2, 3, null, 3, [1, 2, 3], 3]);
    eq(clearPendingJoin(c.roster, 2).pendingJoin, [3]);
    eq(r.members.length, 1, 'input untouched');
    ok(isValidRoster(c.roster), 'valid');
  }
});

test('roster: team of 1 to 3, who goes first, and renaming rules', () => {
  let r = fullRoster();
  eq(addToTeam(r, 1).reason, 'already_in_team');
  r = removeFromTeam(r, 2).roster; r = removeFromTeam(r, 3).roster;
  eq([r.team, removeFromTeam(r, 1).reason, removeFromTeam(r, 3).reason], [[1], 'team_min', 'not_in_team']);
  eq(makeLead(r, 3).roster.team, [3, 1], 'make first also puts it in the team');
  const four = { ...fullRoster(), members: [...fullRoster().members, { id: 4, species: 'sobwing', name: '' }], nextId: 5 };
  eq([addToTeam(four, 4).reason, makeLead(four, 4).reason], ['team_full', 'team_full']);
  eq([copyNumber(four, 2), copyNumber(four, 4)], [1, 1]);
  eq([labelFor({ name: '', number: 2 }, 'Origale'), labelFor({ name: '', number: 1 }, 'Origale'), labelFor({ name: 'Kite', number: 1 }, 'Origale')], ['Origale 2', 'Origale', 'Kite']);
  eq(rename(r, 1, '  돌돌 ').roster.members[0].name, '돌돌');
  eq(rename(rename(r, 1, 'Rocky').roster, 1, '').roster.members[0].name, '', 'empty brings the species name back');
  eq([rename(r, 1, 'x!').reason, rename(r, 1, 'abcdefghijk').reason, rename(r, 9, 'a').reason], ['bad_chars', 'too_long', 'unknown_member']);
});

// ======================================================= the tag team in the dungeon
test('team: everyone enters at full strength in team order', () => {
  const run = quiet([], 'team', { party: partyFromRoster(makeLead(fullRoster(), 3).roster) });
  eq(run.team.map((m) => [m.species, m.hp, m.sanity, m.focus[m.moves[0]], m.fainted]), [['patchmere', 62, 100, 16, false], ['dolmoss', 70, 100, 16, false], ['origale', 52, 100, 16, false]]);
  eq(run.active, 0);
});

test('team: swapping costs one turn, Focus and HP belong to each companion', () => {
  const run = quiet([], 'swap', { party: TRIO() });
  act(run, { type: 'skill', index: 0 });
  const turn = run.turn;
  const r = act(run, { type: 'swap', to: 2 });
  eq([r.turn, run.turn, run.active, lead(run).moves[0], lead(run).focus.patch_bump, run.team[0].focus.pebble_jab], [true, turn + 1, 2, 'patch_bump', 16, 15]);
  const e = enemy(run, 'smearling', 1, 0);
  const before = lead(run).hp;
  act(run, { type: 'swap', to: 1 });
  ok(lead(run).hp < lead(run).maxHp && run.team[2].hp === before, 'the newcomer takes the hit');
  const bad = act(run, { type: 'swap', to: 1 });
  eq([bad.ok, bad.turn, act(run, { type: 'swap', to: 7 }).ok], [false, false, false]);
});

test('team: a fainted companion is replaced for free; all fainted = the run fails', () => {
  const run = quiet([], 'faint', { party: TRIO() });
  enemy(run, 'fraycoil', 1, 0);
  lead(run).hp = 1;
  act(run, { type: 'wait' });
  eq([run.outcome, run.active, run.team[0].fainted, run.team[0].hp, lead(run).hp, run.turn], [null, 1, true, 0, 52, 1]);
  eq(swapChoices(run), [2], 'the fainted one cannot come back out');
  eq(act(run, { type: 'swap', to: 0 }).ok, false);
  lead(run).hp = 1; act(run, { type: 'wait' });
  eq([run.active, run.outcome], [2, null]);
  lead(run).hp = 1; act(run, { type: 'wait' });
  eq([run.outcome, run.team.every((m) => m.fainted)], ['defeat', true]);
});

test('team: an Ember Knot works before the faint, so there is no swap', () => {
  const run = quiet(['ember_knot'], 'knot', { party: TRIO() });
  enemy(run, 'fraycoil', 1, 0);
  lead(run).hp = 1;
  act(run, { type: 'wait' });
  eq([run.active, lead(run).fainted, lead(run).hp], [0, false, 35]);
});

test('team: the bench recovers slowly; the companion on the field and the fainted do not', () => {
  const B = BALANCE.team.bench;
  const run = quiet([], 'bench', { party: TRIO() });
  run.team[0].hp = 10; run.team[1].hp = 10; run.team[1].sanity = 50; run.team[2].hp = 0; run.team[2].fainted = true;
  for (let i = 0; i < 20; i++) act(run, { type: 'wait' });
  eq([run.team[0].hp, run.team[1].hp, run.team[1].sanity, run.team[2].hp], [10, 10 + Math.floor(20 / B.hpEvery) * B.hp, 50 + Math.floor(20 / B.sanityEvery) * B.sanity, 0]);
  run.team[1].hp = run.team[1].maxHp; run.team[1].sanity = 100;
  for (let i = 0; i < 20; i++) act(run, { type: 'wait' });
  eq([run.team[1].hp, run.team[1].sanity], [run.team[1].maxHp, 100], 'never above full');
});

test('save: a save from before companions keeps everything and asks for a starter', () => {
  const old = { ...snapshot(game(), { runInProgress: true, suspend: { v: 1 } }), v: 1 };
  delete old.roster;
  const back = parseSave(JSON.stringify(old));
  eq([back.roster, back.runInProgress, back.suspend, loadPlan(back), back.inventory.wallet, back.name], [null, false, null, 'starter', 210, '지우']);
  eq(parseSave(JSON.stringify(snapshot({ ...game(), roster: { members: [] } }))), null, 'a damaged roster is refused');
});

// ======================================================= Sanity
const SAN = BALANCE.sanity;
const calmWait = (run, n) => { for (let i = 0; i < n && !run.outcome; i++) act(run, { type: 'wait' }); };

test('Sanity: only the companion on the field drains; Nerve makes every loss smaller, nothing lost to rounding', () => {
  const run = quiet([], 'drain', { party: TRIO() });
  const turns = SAN.drainEvery * 20;
  calmWait(run, turns);
  eq(run.team.map((m) => m.sanity), [100 - Math.floor(20 * SAN.drainAmount * (100 - SPECIES_BY_ID.dolmoss.nerve) / 100), 100, 100]);
  const calm = { nerve: SPECIES_BY_ID.patchmere.nerve, sanity: 100, dread: 0 }, jumpy = { nerve: SPECIES_BY_ID.origale.nerve, sanity: 100, dread: 0 };
  for (let i = 0; i < 40; i++) { loseSanity(calm, 1); loseSanity(jumpy, 1); }
  eq([calm.sanity, jumpy.sanity], [100 - 30, 100 - 38]);
  loseSanity(calm, 999); eq(calm.sanity, 0, 'never below 0');
});

test('Sanity: a teammate fainting shakes the others; an Ember Knot prevents that', () => {
  const run = quiet([], 'shock', { party: TRIO() });
  enemy(run, 'fraycoil', 1, 0); lead(run).hp = 1;
  act(run, { type: 'wait' });
  const drop = (id) => Math.floor(SAN.faintLoss * (100 - SPECIES_BY_ID[id].nerve) / 100);
  eq([run.team[1].sanity, run.team[2].sanity], [100 - drop('origale'), 100 - drop('patchmere')]);
  const saved = quiet(['ember_knot'], 'shock', { party: TRIO() });
  enemy(saved, 'fraycoil', 1, 0); lead(saved).hp = 1;
  act(saved, { type: 'wait' });
  eq([saved.team[1].sanity, saved.team[2].sanity], [100, 100]);
});

test('Sanity: at 0 the companion on the field loses HP every turn, and can fall to it', () => {
  const run = quiet([], 'zero');
  lead(run).sanity = 0; lead(run).hp = SAN.zeroHpLoss * 3;
  act(run, { type: 'wait' });
  eq(lead(run).hp, SAN.zeroHpLoss * 2);
  calmWait(run, 2);
  eq([run.outcome, run.cause], ['defeat', { src: 'sanity' }]);
});

test('Sanity: thresholds stack in order', () => {
  const t = SAN.thresholds;
  eq([100, t.items + 1, t.items, t.enemies, t.minimap, t.fog, 1, 0].map((s) => stageLevel(s)), [0, 0, 1, 2, 3, 4, 4, 5]);
  eq([affects(t.enemies, 'items'), affects(t.enemies, 'enemies'), affects(t.enemies, 'minimap')], [true, true, false]);
});

// an open arena with a chosen Sanity, run until illusions appear
function haunted(sanity, seed = 'haunt', species = 'dolmoss') {
  const run = arena(species, seed);
  for (let i = 0; i < 60; i++) { lead(run).sanity = sanity; act(run, { type: 'wait' }); }
  return run;
}

test('hallucinations: each appears only at its threshold, within its limit, and never touches real things', () => {
  const t = SAN.thresholds;
  const count = (run) => [run.phantoms.items.length > 0, run.phantoms.enemies.length > 0, run.warp !== null];
  eq(count(haunted(t.items + 5)), [false, false, false]);
  eq(count(haunted(t.items)), [true, false, false]);
  eq(count(haunted(t.enemies)), [true, true, false]);
  const deep = haunted(t.minimap);
  eq(count(deep), [true, true, true]);
  ok(deep.phantoms.items.length <= SAN.phantomItems.max && deep.phantoms.enemies.length <= SAN.phantomEnemies.max, 'limits');
  eq([deep.enemies.length, deep.items.length, deep.kills, lead(deep).hp], [0, 0, 0, 70], 'illusions do no harm by themselves');
});

test('hallucinations: from the seed, and a calmer companion clears them', () => {
  const picture2 = (run) => JSON.stringify([run.phantoms, run.warp]);
  eq(picture2(haunted(20, 'same')), picture2(haunted(20, 'same')));
  ok(picture2(haunted(20, 'same')) !== picture2(haunted(20, 'other')), 'another seed differs');
  const run = quiet([], 'calm', { party: TRIO() });
  run.team[0].sanity = 30;
  calmWait(run, 36);
  ok(run.warp !== null, 'warped');
  act(run, { type: 'swap', to: 1 });
  eq([run.phantoms.items, run.phantoms.enemies, run.warp], [[], [], null]);
});

test('fake monsters: look like real ones, are targeted like them, and pop (the turn and Focus are lost)', () => {
  const run = arena('origale');
  lead(run).sanity = 50;
  const fake = createWild('p1', 'sobwing', run.player.x + 2, run.player.y, C);
  run.phantoms.enemies.push(fake);
  ok(targetAt(run, fake.x, fake.y) === fake, 'targeted');
  const behind = sturdy(run, 'sobwing', 3, 0);
  const turn = run.turn;
  act(run, { type: 'skill', index: lead(run).moves.indexOf('paper_dart') });
  eq([run.phantoms.enemies.includes(fake), dealt([behind]), run.turn, lead(run).focus.paper_dart, run.kills], [false, [0], turn + 1, 15, 0], 'the line stopped at the illusion');
  const walk = arena(); lead(walk).sanity = 50;
  walk.phantoms.enemies.push(createWild('p1', 'sobwing', walk.player.x + 1, walk.player.y, C));
  const r = act(walk, { type: 'move', dir: 'right' });
  eq([r.turn, walk.phantoms.enemies.length], [false, 1], 'walking into it only turns you, like a real one');
});

test('fake items: some vanish, some are traps, and real items win the tile', () => {
  const step = (trap) => {
    const run = arena(); lead(run).sanity = 60;
    run.phantoms.items.push({ x: run.player.x + 1, y: run.player.y, id: 'keen_flask', trap });
    act(run, { type: 'move', dir: 'right' });
    return [lead(run).hp, run.inventory.satchel.filter(Boolean).length, run.phantoms.items.length];
  };
  eq(step(false), [70, 0, 0]);
  eq(step(true), [70 - SAN.phantomItems.trapDamage, 0, 0]);
});

test('minimap: truthful until warped; then rows slide and the stairs can be shown in the wrong room', () => {
  const run = createRun({ rng: runRng(new Rng('map'), 1), inventory: inv.createInventory(), party: SOLO });
  run.seen.fill(1);
  const honest = minimapView(run);
  eq([honest.stairs, honest.player], [run.map.stairs, { x: run.player.x, y: run.player.y }]);
  lead(run).sanity = SAN.thresholds.minimap; updateHallucinations(run);
  const lie = minimapView(run);
  const truth = { x: run.map.stairs.x + run.warp.shift[run.map.stairs.y], y: run.map.stairs.y };
  ok(run.warp.fakeStairs && (lie.stairs.y !== truth.y || lie.stairs.x !== truth.x), 'stairs lie');
  ok(run.warp.shift.some((s) => s !== 0) && lie.floors.length === honest.floors.length, 'rows slide, nothing else changes');
});

test('items: Sanity drinks and wards', () => {
  const run = quiet(['hearth_brew', 'keepsake_locket', 'firefly_jar', 'wax_stopples', 'steadfast_pin']);
  lead(run).sanity = 10; act(run, { type: 'use', slot: 0 });
  eq(lead(run).sanity, 10 + BALANCE.items.hearth_brew.sanity);
  lead(run).sanity = 70; act(run, { type: 'use', slot: 1 });
  eq(lead(run).sanity, 100, 'never above full');
  act(run, { type: 'use', slot: 2 }); act(run, { type: 'use', slot: 3 }); act(run, { type: 'use', slot: 4 });
  eq([run.wards.firefly, run.wards.stopples, run.wards.pinFloor, run.inventory.satchel.filter(Boolean).length],
    [BALANCE.items.firefly_jar.wardTurns - 3, BALANCE.items.wax_stopples.wardTurns - 2, 1, 0]);
  eq(prep.adjustItem([], 'hearth_brew', 1, SLOTS).ok, true, 'can go in a preset');
});

test('camera: follows the companion and stops at the map edges', () => {
  const map = { w: 40, h: 28 };
  eq(cameraFor(map, { x: 0, y: 0 }, 48, 800, 560), { x: 0, y: 0 });
  eq(cameraFor(map, { x: 39, y: 27 }, 48, 800, 560), { x: 40 * 48 - 800, y: 28 * 48 - 560 });
  eq(cameraFor(map, { x: 20, y: 14 }, 48, 800, 560), { x: 20 * 48 + 24 - 400, y: 14 * 48 + 24 - 280 });
});

test('UI fog: false readings are short and spaced out', () => {
  const { fogEveryMs: every, fogGlitchMs: len } = BALANCE.feedback;
  eq([glitchEpisode(0), glitchEpisode(len - 1), glitchEpisode(every), glitchEpisode(every + len - 1), glitchEpisode(every + len), glitchEpisode(2 * every)], [null, null, 1, 1, null, 2]);
  ok(len <= every / 4, 'truth is shown most of the time');
});

// ======================================================= the three dungeons
test('dungeons: fixed identity, approved floors, pools, traps and fear events', () => {
  eq(DUNGEONS.map((d) => [d.name.en, d.floors]), [['Blackwater Undercroft', 3], ['The Mutterstacks', 4], ['Gloaming Carnival', 5]]);
  eq(DUNGEONS.map((d) => Object.keys(d.enemyWeights[1])), [['murkglim', 'sobwing', 'pipetoad', 'valvesnail'], ['folioworm', 'smearling', 'quillbur', 'waxwick'], ['clatterkey', 'fraycoil', 'tatterkite', 'stubbin']]);
  eq(DUNGEONS.flatMap((d) => Object.keys(d.enemyWeights[1])).sort(), NATIVE_IDS.slice().sort(), 'every native lives somewhere, once');
  eq(DUNGEONS.map((d) => Object.keys(d.events)), [['dark_rooms', 'fear_traps'], ['whispers'], ['horror_enemies', 'fear_traps']]);
  for (const key of ['tileset', 'music']) eq(new Set(DUNGEONS.map((d) => d[key])).size, 3, key);
  eq(new Set(DUNGEONS.map((d) => JSON.stringify(d.palette))).size, 3, 'palettes');
  for (const d of DUNGEONS) {
    ok(Object.keys(d.lootWeights).every((id) => ITEM_BY_ID[id]), 'loot ids');
    ok(d.suggest.every((id) => ITEM_BY_ID[id] && ITEM_BY_ID[id].buy !== null), 'suggested kit can be bought');
    const own = { blackwater_undercroft: 'firefly_jar', mutterstacks: 'wax_stopples', gloaming_carnival: 'steadfast_pin' };
    eq(['firefly_jar', 'wax_stopples', 'steadfast_pin'].filter((w) => d.lootWeights[w] || d.suggest.includes(w)), [own[d.id]], d.id + ': only its own counter item');
  }
});

const enterDungeon = (dungeon, seed, job = null) => createRun({ rng: runRng(new Rng(seed), 1), inventory: inv.createInventory(), party: SOLO, dungeon, job });

test('dungeons: 120 floors each are valid, with their own monsters, traps and events', () => {
  for (const d of DUNGEONS) {
    const seen = new Set();
    for (let n = 0; n < 120; n++) {
      const run = enterDungeon(d.id, d.id + n);
      startFloor(run, 1 + (n % d.floors));
      const wilds = run.enemies.filter((e) => !e.horror), horrors = run.enemies.filter((e) => e.horror);
      ok(wilds.every((e) => d.enemyWeights[1][e.type]), d.id + ' natives');
      wilds.forEach((e) => seen.add(e.type));
      const ev = d.events;
      ok(ev.horror_enemies ? horrors.length >= ev.horror_enemies.min && horrors.length <= ev.horror_enemies.max : horrors.length === 0, d.id + ' Forgotten');
      ok(ev.dark_rooms ? run.dark.length >= 1 && !run.dark.includes(run.map.startRoom) : run.dark.length === 0, d.id + ' dark rooms');
      ok(ev.whispers ? run.whisperAt >= run.turn + ev.whispers.minGap : run.whisperAt === 0, d.id + ' whispers');
      const allowed = [...Object.keys(d.traps), ...(ev.fear_traps ? ['fear_trap'] : [])];
      ok(run.traps.every((t) => allowed.includes(t.type)), d.id + ' trap types');
      const tiles = [...run.traps, ...run.enemies, ...run.items, run.map.stairs, run.map.start].map((t) => `${t.x},${t.y}`);
      eq(new Set(tiles).size, tiles.length, d.id + ': nothing shares a tile');
      ok((run.target !== null) === (run.floor === d.floors), d.id + ' target on the last floor');
    }
    eq(seen.size, 4, d.id + ' all four natives appear');
  }
});

test('jobs: a job counts only in its own dungeon', () => {
  const lantern = JOB_IN('mutterstacks');
  eq([enterDungeon('mutterstacks', 'j', lantern).job.id, enterDungeon('gloaming_carnival', 'j', lantern).job], [lantern.id, null]);
});
test('dark rooms: short sight and Sanity loss inside; a Firefly Jar stops both', () => {
  const dark = C.events.dark_rooms;
  const stand = (jar) => {
    const run = arena(); run.dark = [0]; run.seen.fill(0);
    if (jar) run.wards.firefly = 999;
    reveal(run);
    const sight = run.visible.reduce((a, b) => a + b, 0);
    for (let i = 0; i < 40; i++) act(run, { type: 'wait' });
    return { sight, sanity: lead(run).sanity, blind: isBlinded(run) };
  };
  const without = stand(false), withJar = stand(true);
  eq([without.sight, without.blind, withJar.blind], [(2 * dark.sight + 1) ** 2, true, false]);
  ok(withJar.sight > without.sight * 5, 'full sight');
  ok(without.sanity < withJar.sanity - 10, `dark costs Sanity (${without.sanity} vs ${withJar.sanity})`);
});

test('whispers: a drain every 15-30 turns; Wax Stopples block it, and only it', () => {
  const play = (stopples) => {
    const run = quiet([], 'whisper', {});
    run.cfg = dungeonConfig('mutterstacks'); run.whisperAt = 15; if (stopples) run.wards.stopples = 999;
    const at = [];
    for (let i = 0; i < 120; i++) { const before = run.whisperAt; act(run, { type: 'wait' }); if (run.whisperAt !== before) at.push(run.turn); }
    return { at, sanity: lead(run).sanity, heard: run.log.filter((e) => e.key.startsWith('log.whisper.')).length };
  };
  const loud = play(false), muffled = play(true);
  ok(loud.at.every((t, i) => i === 0 || (t - loud.at[i - 1] >= 15 && t - loud.at[i - 1] <= 30)), 'gaps ' + loud.at);
  ok(loud.heard > 0 && muffled.heard === 0 && muffled.sanity > loud.sanity, 'stopples');
});

test('the Forgotten: not a species; frighten on first sight and touch; a Steadfast Pin halves it for the floor', () => {
  ok(FORGOTTEN.every((f) => !SPECIES_BY_ID[f.id]), 'never a species you could keep');
  const meet = (pin) => {
    const run = arena('patchmere'); if (pin) run.wards.pinFloor = run.floor;
    const steward = createForgotten('f1', 'smiling_steward', run.player.x + 1, run.player.y);
    run.enemies.push(steward);
    act(run, { type: 'wait' });
    const first = [lead(run).hp, lead(run).sanity, steward.seenOnce];
    act(run, { type: 'wait' });
    return { first, after: [lead(run).hp, lead(run).sanity] };
  };
  const a = meet(false), b = meet(true), f = FORGOTTEN[0];
  eq([a.first[0], a.first[2]], [62 - f.damage, true]);
  eq(a.after[0], 62 - 2 * f.damage);
  ok(100 - b.after[1] <= Math.ceil((100 - a.after[1]) / 2) + 1, `pin halves (${a.after[1]} vs ${b.after[1]})`);
  const far = arena(); far.enemies.push(createForgotten('f2', 'unstrung', far.player.x + 3, far.player.y));
  act(far, { type: 'wait' });
  eq([lead(far).hp, Math.abs(far.enemies[0].x - far.player.x)], [70, 2], 'it only walks up from a distance');
  const hit = arena(); const doll = createForgotten('f3', 'unstrung', hit.player.x + 1, hit.player.y); hit.enemies.push(doll);
  act(hit, { type: 'skill', index: 0 });
  eq(doll.maxHp - doll.hp, 9 + 4, 'it can be fought');
});

test('traps: each works once and does what it says', () => {
  const walk = (type, setup) => {
    const run = arena(); if (setup) setup(run);
    run.traps = [{ x: run.player.x + 1, y: run.player.y, type, spent: false }];
    const from = run.player.x;
    act(run, { type: 'move', dir: 'right' });
    return { run, moved: run.player.x - from };
  };
  const T2 = BALANCE.traps;
  const fear = walk('fear_trap');
  eq([100 - lead(fear.run).sanity, fear.run.phantoms.enemies.length, fear.run.traps[0].spent], [Math.floor(T2.fear_trap.sanity * 0.9), 1, true]);
  act(fear.run, { type: 'wait' });
  eq(fear.run.phantoms.enemies.length, 1, 'the phantom stays even with a calm mind');
  eq(walk('slick_tile').moved, 1 + T2.slick_tile.slide);
  eq(walk('slick_tile', (run) => { sturdy(run, 'clatterkey', 3, 0); }).moved, 2, 'stops in front of a monster');
  const snare = walk('paper_snare');
  const turn = snare.run.turn, x = snare.run.player.x;
  for (let i = 0; i < T2.paper_snare.hold; i++) act(snare.run, { type: 'move', dir: 'right' });
  eq([snare.run.player.x - x, snare.run.turn - turn], [0, T2.paper_snare.hold], 'held, but the turns pass');
  act(snare.run, { type: 'move', dir: 'right' });
  eq(snare.run.player.x - x, 1, 'free again');
  const ink = walk('ink_puddle');
  eq(lead(ink.run).moves.reduce((sum, id) => sum + MOVES[id].maxFocus - lead(ink.run).focus[id], 0), T2.ink_puddle.focus);
  eq(lead(walk('snap_rope').run).hp, 70 - T2.snap_rope.damage);
  const again = walk('snap_rope'); act(again.run, { type: 'move', dir: 'left' }); act(again.run, { type: 'move', dir: 'right' });
  eq(lead(again.run).hp, 70 - T2.snap_rope.damage, 'spent');
});

// ======================================================= the Plea Post and rank
test('board: one job per dungeon, rescues name a native, retrievals a keepsake, all from the seed', () => {
  const kinds = new Set();
  for (let n = 0; n < 200; n++) {
    const b = createBoard('board-' + n);
    eq(b.jobs.map((j) => j.dungeon), DUNGEONS.map((d) => d.id));
    ok(isValidBoard(b), 'valid');
    for (const j of b.jobs) {
      kinds.add(j.type);
      ok(DUNGEON_BY_ID[j.dungeon].enemyWeights[1][j.requester], 'requester is a native');
      ok(j.type === 'rescue' ? j.keepsake === null : KEEPSAKES.includes(j.keepsake), 'keepsake');
    }
  }
  eq([...kinds].sort(), ['rescue', 'retrieval']);
  eq(createBoard('same'), createBoard('same'));
  eq([rewardFor(BOARD.jobs[0]), rewardFor(BOARD.jobs[2])], [{ money: 200, item: 'faded_crownpiece' }, { money: 450, item: 'starglass_shard' }]);
});

test('rank: +10 for a success, -5 for a failure, never below 0; the finished job is replaced, escaping keeps it', () => {
  let b = createBoard('rank');
  const first = b.jobs[1];
  eq(resolveJob(b, 'rank', first, null).board, b, 'escaping changes nothing');
  eq(resolveJob(b, 'rank', null, 'failure').board, b, 'no job, nothing fails');
  const fail = resolveJob(b, 'rank', first, 'failure');
  eq([fail.board.rank, fail.rankChange], [0, 0]);
  ok(!fail.board.jobs.some((j) => j.id === first.id) && fail.board.jobs[1].dungeon === first.dungeon, 'removed and refilled in place');
  eq([fail.board.jobs[0], fail.board.jobs[2]], [b.jobs[0], b.jobs[2]]);
  b = resolveJob(fail.board, 'rank', fail.board.jobs[0], 'success').board;
  b = resolveJob(b, 'rank', b.jobs[0], 'success').board;
  const down = resolveJob(b, 'rank', b.jobs[2], 'failure');
  eq([b.rank, down.board.rank, down.rankChange], [20, 15, -5]);
  eq(new Set(down.board.jobs.map((j) => j.id)).size, 3);
});

test('failed job: every job has an unsettling scene in both languages', () => {
  for (const type of ['rescue', 'retrieval']) {
    ok(TAKEN[type].length >= 3, type);
    for (const scene of TAKEN[type]) {
      ok(scene.length >= 3, 'lines');
      ok(scene.every((l) => ['narrator', 'requester', 'voice'].includes(l.speaker) && l.en && /[가-힣]/.test(l.ko)), 'both languages');
      ok(!/blood|corpse|gore|kill|died|dies|dead|death|피|시체|죽/i.test(scene.map((l) => l.en + ' ' + l.ko.replace(/피해|어슴푸레|피어/g, '')).join(' ')), 'nothing graphic');
    }
  }
  eq(takenScene({ type: 'rescue', id: 4 }), TAKEN.rescue[1]);
});

test('save: an abandoned run in the job dungeon fails the job and costs rank', () => {
  const g = game();
  const job = g.board.jobs[2];                                     // the carnival job (id 3), accepted
  const save = parseSave(JSON.stringify(snapshot({ ...g, destination: job.dungeon }, { runInProgress: true })));
  const r = applyLostRun(save);
  eq([r.lost.failedJob.id, r.lost.rankChange, r.save.board.rank, r.save.job], [job.id, -5, 15, null]);
  ok(!r.save.board.jobs.some((j) => j.id === job.id), 'gone from the board');
});

// ======================================================= recruiting
function askRate(setup, kills = 4000) {
  let asked = 0;
  const run = quiet([], 'ask', { party: SOLO });
  run.recruitable = [...NATIVE_IDS];
  for (let i = 0; i < kills; i++) {
    const e = enemy(run, 'sobwing', 5, 0, 1);
    if (setup) setup(run, e);
    damageEnemy(run, e, 999);
    if (run.offer) { asked++; run.offer = null; }
    run.log.length = 0; run.events.length = 0;
  }
  return asked / kills;
}

test('recruiting: about 5% of beaten wild monsters ask; never the Forgotten, never with no room', () => {
  const rate = askRate();
  ok(Math.abs(rate - BALANCE.recruit.recruitChanceDefeat) < 0.015, 'rate ' + rate);
  eq(askRate((run, e) => { e.horror = true; }, 800), 0, 'the Forgotten');
  eq(askRate((run) => { run.recruitable = NATIVE_IDS.filter((s) => s !== 'sobwing'); }, 800), 0, 'you already have one');
  eq(askRate((run) => { run.recruits = ['sobwing']; }, 800), 0, 'one already said yes this trip');
  const run = arena(); run.recruitable = [...NATIVE_IDS]; lead(run).sanity = 50;
  const fake = createWild('p1', 'sobwing', run.player.x + 1, run.player.y, C); run.phantoms.enemies.push(fake);
  for (let i = 0; i < 100; i++) { if (!run.phantoms.enemies.length) run.phantoms.enemies.push({ ...fake }); lead(run).focus.pebble_jab = 9; lead(run).sanity = 50; act(run, { type: 'skill', index: 0 }); }
  eq(run.offer, null, 'illusions never ask');
});

test('recruiting: the question pauses the run; yes or no, no turn passes and no name is asked', () => {
  const run = quiet([], 'offer'); run.offer = { species: 'murkglim' };
  eq([act(run, { type: 'wait' }).reason, run.turn], ['offer_pending', 0]);
  const r = act(run, { type: 'recruit', accept: true });
  eq([r.turn, run.offer, run.recruits], [false, null, ['murkglim']]);
  eq(act(run, { type: 'recruit', accept: true }).reason, 'no_offer');
  run.offer = { species: 'sobwing' }; act(run, { type: 'recruit', accept: false });
  eq(run.recruits, ['murkglim']);
});

test('recruiting: accepted monsters come home unless the run is a defeat', () => {
  for (const outcome of ['cleared', 'escaped', 'defeat']) {
    const run = quiet(); run.recruits = ['sobwing']; run.outcome = outcome;
    eq(applyOutcome(run).result.recruits, outcome === 'defeat' ? [] : ['sobwing'], outcome);
  }
});

test('rescue: the requester joins about 15% of the time INSTEAD of the reward; retrievals never', () => {
  const finish = (type, i, mine = false, promised = false) => {
    const run = quiet(); run.outcome = 'cleared';
    run.job = { ...JOB_IN('blackwater_undercroft'), type, keepsake: type === 'rescue' ? null : 'ribbon' };
    run.recruitable = mine ? [] : [...NATIVE_IDS];
    run.recruits = promised ? [run.job.requester] : [];
    return applyOutcome(run, new Rng('rescue-' + i));
  };
  let joined = 0;
  for (let i = 0; i < 4000; i++) {
    const o = finish('rescue', i);
    if (o.result.requesterJoins) { joined++; ok(o.result.reward === null && o.inventory.wallet === 300, 'instead of the reward'); }
    else ok(o.result.reward !== null && o.inventory.wallet === 500, 'normal reward');
  }
  ok(Math.abs(joined / 4000 - BALANCE.recruit.recruitChanceRescue) < 0.02, 'rate ' + joined / 4000);
  for (let i = 0; i < 300; i++) { eq(finish('retrieval', i).result.requesterJoins, false); eq(finish('rescue', i, true).result.requesterJoins, false, 'you have that kind: normal reward'); eq(finish('rescue', i, false, true).result.requesterJoins, false, 'already coming'); }
});

// ======================================================= one of each species, release, line-ups
const withRecruit = (r = fullRoster(), species = 'sobwing') => addRecruit(r, species).roster;

test('collection: one of each species; only dungeon species you lack can be recruited', () => {
  let r = createRoster('origale');
  eq(recruitableSpecies(r), NATIVE_IDS);
  for (const species of NATIVE_IDS) { r = addRecruit(r, species).roster; eq(addRecruit(r, species).reason, 'owned', species); }
  eq([r.members.length, recruitableSpecies(r), r.team, owns(r, 'fraycoil'), owns(r, 'dolmoss')], [1 + NATIVE_IDS.length, [], [1], true, false]);
  eq([addRecruit(r, 'dolmoss').reason, addRecruit(r, 'nope').reason], ['not_recruitable', 'unknown_member']);
  r = recordJobSuccess(recordJobSuccess(r).roster).roster;
  eq([r.members.length, new Set(r.members.map((m) => m.species)).size, isValidRoster(r)], [SPECIES.length, SPECIES.length, true]);
  ok(r.members.every((m) => m.name === ''), 'no names asked');
  ok(!isValidRoster({ ...r, members: [...r.members, { ...r.members[1], id: 99 }], nextId: 100 }), 'two of a kind is not a valid roster');
});

test('collection: after releasing one, another of its kind can join and the first stays in Farlamp', () => {
  let r = withRecruit();
  const first = r.members[r.members.length - 1].id;
  r = release(rename(r, first, 'Drip').roster, first).roster;
  ok(recruitableSpecies(r).includes('sobwing'), 'can be recruited again');
  r = addRecruit(r, 'sobwing').roster;
  const again = r.members[r.members.length - 1];
  eq([again.name, again.xp, again.id !== first, r.departed.map((m) => m.name)], ['', 0, true, ['Drip']]);
});

test('older saves with copies: the strongest of each kind stays, the rest move to Farlamp', () => {
  const grown = (id, species, xp, name = '') => ({ id, species, name, ...newGrowth(), xp });
  const old = { members: [grown(1, 'dolmoss', 0), grown(2, 'sobwing', 40), grown(3, 'sobwing', 200, 'Big'), grown(4, 'sobwing', 10), grown(5, 'fraycoil', 0), grown(6, 'fraycoil', 0), grown(7, 'dolmoss', 900)],
    team: [2, 6, 7], starterId: 1, nextId: 8, jobsDone: 2, pendingJoin: [4], departed: [], lineups: [[2, 4], [3, 1], null] };
  const r = upgradeRoster(old);
  eq(r.members.map((m) => m.id), [1, 3, 6], 'starter kept; most XP; then the one in the team');
  eq([r.team, r.pendingJoin, r.lineups, r.departed.map((m) => m.id), isValidRoster(r)], [[6], [], [null, [3, 1], null], [2, 4, 5, 7], true]);
  eq(old.members.length, 7, 'input untouched');
  const lonely = upgradeRoster({ ...old, team: [2] });
  eq(lonely.team, [1], 'never an empty team');
  const clean = fullRoster();
  eq(upgradeRoster(clean), clean);
});

test('the square: up to 4 of your companions, a different pick after each trip, the same after a reload', () => {
  let r = { ...fullRoster(), pendingJoin: [] };    // their join scenes have played
  eq(companionsOut(r, 'sq', 1).sort(), [1, 2, 3], 'fewer than 4: everyone');
  for (const species of NATIVE_IDS) r = addRecruit(r, species).roster;
  const seen = new Set(), picks = new Set();
  for (let run = 0; run < 200; run++) {
    const out = companionsOut(r, 'sq', run);
    ok(out.length === BALANCE.team.shownInSquare && new Set(out).size === out.length && out.every((id) => memberById(r, id)), 'four of yours');
    eq(out, companionsOut(r, 'sq', run), 'stable');
    out.forEach((id) => seen.add(id)); picks.add(out.slice().sort().join());
  }
  eq(seen.size, r.members.length, 'everyone gets a turn, starters included');
  ok(picks.size > 50, 'it really changes');
  const waiting = { ...fullRoster(), pendingJoin: [2] };
  eq(companionsOut(waiting, 'sq', 1).sort(), [1, 3], 'not before their join scene');
});
test('release: your first companion is protected; others leave for Farlamp and are remembered', () => {
  let r = withRecruit();
  eq(release(r, r.starterId).reason, 'protected');
  r = saveLineup(r, 0).roster;
  const after = release(r, 2).roster;
  eq([after.members.map((m) => m.id), after.team, after.lineups[0], after.departed.map((m) => m.species), isValidRoster(after)], [[1, 3, 4], [1, 3], [1, 3], ['origale'], true]);
  const solo = { ...r, team: [4] };
  eq(release(solo, 4).reason, 'team_min');
  let many = fullRoster();
  for (let i = 0; i < 50; i++) { const added = addRecruit(many, 'sobwing'); many = release(added.roster, added.id).roster; }
  eq(many.departed.length, BALANCE.recruit.rememberDeparted);
});

test('release: a starter who left does not join a second time', () => {
  let r = recordJobSuccess(createRoster('dolmoss')).roster;
  r = release(r, 2).roster;
  r = recordJobSuccess(r).roster;
  eq(r.members.map((m) => m.species), ['dolmoss', 'patchmere']);
});

test('line-ups: save the team in order and send it out again; older saves gain empty slots', () => {
  let r = makeLead(fullRoster(), 3).roster;
  eq(useLineup(r, 1).reason, 'empty_lineup');
  r = saveLineup(r, 1).roster;
  r = makeLead(removeFromTeam(r, 1).roster, 2).roster;
  eq(useLineup(r, 1).roster.team, [3, 1, 2]);
  eq([r.lineups.length, saveLineup(r, 7).reason], [BALANCE.team.maxLineups, 'bad_slot']);
  const old = { ...fullRoster() }; delete old.lineups; delete old.departed;
  ok(isValidRoster(upgradeRoster(old)) && !isValidRoster(old), 'upgrade');
});

test('save: a version 2 save keeps its companions and gets a Plea Post; its old job is dropped without penalty', () => {
  const old = { ...snapshot(game(), { runInProgress: true }), v: 2, job: 'moon_charm' };
  delete old.board; delete old.roster.lineups; delete old.roster.departed; delete old.story; delete old.visitors;
  const back = parseSave(JSON.stringify(old));
  eq([back.v, back.roster.members.length, back.roster.lineups.length, back.job, back.board.rank, back.runInProgress, loadPlan(back)], [3, 3, 3, null, 0, false, 'town']);
  ok(isValidBoard(back.board), 'board');
});

test('balance: only the Mutterstacks has gentler wild monsters', () => {
  eq(DUNGEONS.map((d) => [d.wild.hpMult, d.wild.damageMult, d.wild.focusMult]), [[0.4, 0.4, 1], [0.35, 0.35, 1], [0.4, 0.4, 1]]);
  const run = createRun({ rng: runRng(new Rng('soft'), 1), inventory: inv.createInventory(), party: SOLO, dungeon: 'mutterstacks' });
  ok(run.enemies.every((e) => e.maxHp === Math.floor(SPECIES_BY_ID[e.type].hp * 0.35)), 'spawned with the dungeon multiplier');
});

// ======================================================= the story
test('story: every line exists in both languages, from a known speaker, with known placeholders', () => {
  const all = [...Object.values(SCENES).flat(), ...Object.values(PLEAS).flatMap((x) => [x.rescue, x.retrieval]), ...Object.values(THANKS), ...Object.values(VISITS).flat(), ...Object.values(AT_HOME).flat()];
  ok(all.length > 80, 'lines ' + all.length);
  for (const l of all) {
    ok(l.en && /[가-힣]/.test(l.ko), 'both languages: ' + l.en);
    ok(['narrator', 'requester', 'voice', ...Object.keys(CAST)].includes(l.speaker), l.speaker);
    for (const s of [l.en, l.ko]) ok((s.match(/\{\w+\}/g) || []).every((x) => ['{name}', '{who}', '{keepsake}'].includes(x)), s);
    ok(!/blood|corpse|gore|kill|killed|died|dies|dead|death/i.test(l.en), 'nothing graphic: ' + l.en);
  }
  ok(NATIVE_IDS.every((id) => PLEAS[id].rescue && PLEAS[id].retrieval && THANKS[id]), 'every native can ask and thank');
  ok(SPECIES.every((s) => VISITS[s.id] && VISITS[s.id].length >= 2), 'every species has its own visiting lines');
  ok(SPECIES.every((s) => AT_HOME[s.id] && AT_HOME[s.id].length >= 2), 'and its own lines at home');
  eq(new Set(Object.values(VISITS).flat().map((l) => l.en)).size, Object.values(VISITS).flat().length, 'no shared lines');
  ok(SCENES.opening[SCENES.opening.length - 1].en.includes('What should I call you?'), 'the opening ends with the question');
  ok(SCENES.opening.every((l) => !l.en.includes('{name}')), 'the opening cannot use the name yet');
  ok(['lantern', 'welcome', 'after_act2', 'epilogue'].every((id) => SCENES[id].some((l) => l.en.includes('{name}'))), 'later scenes use your name');
});

test('story: three acts, one story job each; each clear opens the next dungeon', () => {
  let s = createStory();
  eq([s.act, s.queue, unlockedDungeons(s), storyJob(s).dungeon, STORY_JOBS.length], [1, ['welcome'], ['blackwater_undercroft'], 'blackwater_undercroft', 3]);
  s = completeAct(dequeueScene(s));
  eq([s.queue, unlockedDungeons(s), storyJob(s).dungeon], [['after_act1'], ['blackwater_undercroft', 'mutterstacks'], 'mutterstacks']);
  s = completeAct(dequeueScene(s));
  eq([s.queue, unlockedDungeons(s).length, storyJob(s).dungeon, isFinished(s)], [['after_act2'], 3, 'gloaming_carnival', false]);
  s = completeAct(dequeueScene(s));
  eq([s.queue, storyJob(s), isFinished(s), unlockedDungeons(s).length, completeAct(s)], [['epilogue'], null, true, 3, s]);
  ok(isValidStory(s) && !isValidStory({ act: 9, queue: [] }) && !isValidStory({ act: 1, queue: ['nope'] }), 'validation');
});

test('story job: counts in its dungeon, pays like a normal job, never recruits; rank changes, the board does not', () => {
  const job = storyJob(createStory());
  const run = enterDungeon(job.dungeon, 'story', job);
  eq(run.job.story, true);
  run.recruitable = [...NATIVE_IDS]; run.outcome = 'cleared';
  const o = applyOutcome(run, { chance: () => true });
  eq([o.result.requesterJoins, o.result.reward], [false, rewardFor(job)]);
  const r = resolveJob(BOARD, 'tests', job, 'success');
  eq([r.board.jobs, r.board.nextId, r.board.rank], [BOARD.jobs, BOARD.nextId, 10]);
});

test('save: a failed or abandoned story job stays accepted; closed dungeons cannot be kept', () => {
  const g = { ...game(), story: createStory(), job: 'story', destination: 'blackwater_undercroft' };
  const save = parseSave(JSON.stringify(snapshot(g, { runInProgress: true })));
  eq(acceptedJobOf(save).dungeon, 'blackwater_undercroft');
  const lost = applyLostRun(save);
  eq([lost.save.job, lost.lost.failedJob.story, lost.save.board.rank, lost.save.story.act], ['story', true, 15, 1]);
  const closed = parseSave(JSON.stringify(snapshot({ ...game(), story: createStory(), job: 3, destination: 'gloaming_carnival' })));
  eq([closed.job, closed.destination], [null, 'blackwater_undercroft']);
});

test('save: a save from before the story starts it at the beginning', () => {
  const old = snapshot(game()); delete old.story; delete old.visitors;
  const back = parseSave(JSON.stringify(old));
  eq([back.story, back.visitors, back.roster.members.length], [createStory(), [], 3]);
});

test('visitors: three separate 20% rolls, at most 3 different ones, only the released', () => {
  const departed = Array.from({ length: 8 }, (_, i) => ({ id: 20 + i, species: 'sobwing', name: '' }));
  const counts = [0, 0, 0, 0];
  for (let i = 0; i < 20000; i++) {
    const v = rollVisitors(departed, new Rng('v' + i));
    counts[v.length]++;
    ok(new Set(v).size === v.length && v.every((id) => departed.some((m) => m.id === id)), 'distinct and departed');
  }
  const share = counts.map((n) => n / 20000), want = [0.512, 0.384, 0.096, 0.008];
  ok(share.every((x, i) => Math.abs(x - want[i]) < 0.015), 'shares ' + share);
  for (let i = 0; i < 300; i++) { eq(rollVisitors([], new Rng('e' + i)), []); ok(rollVisitors(departed.slice(0, 1), new Rng('o' + i)).length <= 1, 'one released, one visitor'); }
  const kept = parseSave(JSON.stringify(snapshot({ ...game(), roster: release(addRecruit(fullRoster(), 'sobwing').roster, 4).roster, visitors: [4, 999] })));
  eq(kept.visitors, [4]);
});

// ======================================================= growth
const GR = BALANCE.growth;
const trained = (species, { xp = 0, moves = 0, stats = 0, mind = 0 } = {}) => [{ memberId: 1, species, xp, tree: { moves, stats, mind } }];
const MAXXP = GR.xpForLevel[GR.xpForLevel.length - 1];
function ring(species, growth, seed = 'ring') {            // an arena with a trained companion
  const run = arena(species, seed);
  run.team = createTeam(trained(species, growth));
  return run;
}

test('levels: 1 to 10 from XP; HP, Power and Guard grow; the 4th move arrives at level 6', () => {
  eq([levelOf(0), levelOf(GR.xpForLevel[0] - 1), levelOf(GR.xpForLevel[0]), levelOf(MAXXP), levelOf(999999)], [1, 1, 2, 10, 10]);
  eq([xpToNext(0), xpToNext(MAXXP)], [GR.xpForLevel[0], 0]);
  for (const s of SPECIES) {
    const one = statsFor(s.id), ten = statsFor(s.id, { ...newGrowth(), xp: MAXXP });
    eq([one.moves.length, ten.moves.length, ten.maxHp - one.maxHp, ten.power - one.power, ten.guard - one.guard], [3, 4, 36, 3, 2], s.id);
    eq(statsFor(s.id, { ...newGrowth(), xp: GR.xpForLevel[4] - 1 }).moves.length, 3, 'level 5');
  }
  eq(createTeam(trained('dolmoss', { xp: MAXXP }))[0].moves[3], 'topple');
});

test('XP: all to the one on the field, half to the bench, none to the fainted; illusions give nothing', () => {
  const run = quiet([], 'xp', { party: TRIO() });
  run.team[2].fainted = true;
  damageEnemy(run, enemy(run, 'sobwing', 3, 0), 999);
  eq(run.team.map((m) => m.gained), [GR.xpPerEnemy, GR.xpPerEnemy / 2, 0]);
  const horror = createForgotten('f1', 'unstrung', run.player.x + 2, run.player.y); run.enemies.push(horror);
  damageEnemy(run, horror, 999);
  eq(run.team[0].gained, GR.xpPerEnemy + GR.xpPerForgotten);
  const walk = arena(); walk.phantoms.enemies.push(createWild('p1', 'sobwing', walk.player.x + 1, walk.player.y, C));
  act(walk, { type: 'skill', index: 0 });
  eq(lead(walk).gained, 0);
});

test('after a run: XP is kept even on failure; skill points only on success (2 for the long dungeon)', () => {
  const r = fullRoster();
  const team = [{ memberId: 1, gained: 40 }, { memberId: 3, gained: 20 }];
  const lost = applyRunGrowth(r, team, false, 3);
  eq(lost.members.map((m) => [m.xp, m.sp]), [[40, 0], [0, 0], [20, 0]]);
  eq(applyRunGrowth(r, team, true, 4).members.map((m) => m.sp), [1, 0, 1]);
  eq(applyRunGrowth(r, team, true, 5).members.map((m) => m.sp), [2, 0, 2]);
  eq([skillPointsFor(3), skillPointsFor(4), skillPointsFor(5)], [1, 1, 2]);
});

test('skill tree: 3 branches of 3 nodes costing 1, 1, 2, in order', () => {
  let m = { ...newGrowth(), sp: 3 };
  const a = buyNode(m, 'stats'), b = buyNode(a.member, 'stats');
  eq([a.member.sp, b.member.sp, b.member.tree.stats, buyNode(b.member, 'stats').reason, buyNode(b.member, 'mind').ok], [2, 1, 2, 'no_points', true]);
  m = { ...newGrowth(), sp: 20, tree: { moves: 3, stats: 0, mind: 0 } };
  eq([buyNode(m, 'moves').reason, buyNode(m, 'nope').reason], ['branch_done', 'unknown_branch']);
  const r = { ...fullRoster(), members: fullRoster().members.map((x) => ({ ...x, sp: 4 })) };
  const after = trainMember(r, 2, 'mind').roster;
  eq([memberById(after, 2).sp, memberById(after, 2).tree.mind, memberById(r, 2).sp, isValidRoster(after)], [3, 1, 4, true]);
});

test('skill tree: every node changes what it says', () => {
  const base = statsFor('origale'), full = statsFor('origale', { ...newGrowth(), tree: { moves: 3, stats: 3, mind: 3 } });
  eq([full.maxHp - base.maxHp, full.power - base.power, full.guard - base.guard, full.nerve - base.nerve], [8, 1, 1, 10]);
  eq([full.powerBonus, full.maxFocus.crease_peck - base.maxFocus.crease_peck, full.maxFocus.paper_dart - base.maxFocus.paper_dart], [{ paper_dart: 2 }, 3, 0]);
  eq([full.thresholdShift, full.zeroLossMult, full.signature, base.signature], [5, 0.5, true, false]);
  const run = ring('origale', { moves: 2 });
  const e = sturdy(run, 'sobwing', 2, 0);
  skill(run, 'paper_dart');
  eq(dealt([e]), [9 + 2 + 5], 'first move +2');
  run.team = createTeam(trained('origale', { mind: 3 }));
  lead(run).sanity = SAN.thresholds.items;
  eq([troubles(lead(run), 'items'), stageLevel(SAN.thresholds.items, lead(run).thresholdShift), stageLevel(SAN.thresholds.items)], [false, 0, 1]);
  lead(run).sanity = 0; lead(run).hp = 40; run.enemies = [];
  act(run, { type: 'wait' });
  eq(lead(run).hp, 40 - Math.max(1, Math.round(SAN.zeroHpLoss * 0.5)));
});

test('signatures: all fifteen do what DESIGN.md says', () => {
  eq(SIGNATURE_SPECIES, SPECIES.map((s) => s.id));
  const sig = { xp: MAXXP, moves: 3 };
  // Dolmoss: Tumbledown stuns
  let run = ring('dolmoss', sig); let e = sturdy(run, 'smearling', 1, 0);
  const hp = lead(run).hp; skill(run, 'tumbledown');
  eq([lead(run).hp, e.sleep], [hp, 0], 'stunned for exactly this turn');
  // Origale and Sobwing: the line passes through the first
  for (const [species, move] of [['origale', 'paper_dart'], ['sobwing', 'droplet_shot']]) {
    run = ring(species, sig); const a = sturdy(run, 'clatterkey', 1, 0), b = sturdy(run, 'clatterkey', 3, 0), c2 = sturdy(run, 'clatterkey', 4, 0);
    skill(run, move);
    eq([a.hp < 500, b.hp < 500, c2.hp < 500], [true, true, false], species);
    run = ring(species, { xp: MAXXP }); const x = sturdy(run, 'clatterkey', 1, 0), y = sturdy(run, 'clatterkey', 3, 0);
    skill(run, move); eq([x.hp < 500, y.hp < 500], [true, false], species + ' without it');
  }
  // Patchmere: the bench gets the full Lullaby
  run = quiet([], 'sig', { party: [{ memberId: 1, species: 'patchmere', tree: { moves: 3, stats: 0, mind: 0 } }, { memberId: 2, species: 'dolmoss' }] });
  run.team.forEach((m) => { m.sanity = 50; }); skill(run, 'lullaby_hum');
  eq(run.team.map((m) => m.sanity), [65, 65]);
  // Murkglim: Spot Shine lasts 30 turns
  for (const [tree, turns] of [[0, 15], [3, 30]]) { run = ring('murkglim', { moves: tree }); skill(run, 'spot_shine'); eq(lead(run).buffs.shine.turns, turns); }
  // Folioworm: Hush covers the next one swapped in
  run = quiet([], 'hush', { party: [{ memberId: 1, species: 'folioworm', tree: { moves: 3, stats: 0, mind: 0 } }, { memberId: 2, species: 'dolmoss' }] });
  skill(run, 'hush'); act(run, { type: 'swap', to: 1 });
  ok(lead(run).buffs.hush, 'carried over');
  // Smearling: Smudge hits sleepers harder
  run = ring('smearling', { moves: 3 }); e = sturdy(run, 'sobwing', 1, 0); skill(run, 'smudge'); const awake = 500 - e.hp;
  e.hp = 500; e.sleep = 3; skill(run, 'smudge');
  eq(500 - e.hp - awake, BALANCE.signatures.sleeperBonus);
  // Clatterkey: Wind Up costs no turn
  run = ring('clatterkey', sig); const t0 = run.turn; skill(run, 'wind_up');
  eq(run.turn, t0);
  // Fraycoil: Streamer Whip pulls the target 1 tile closer
  run = ring('fraycoil', sig); e = sturdy(run, 'clatterkey', 3, 0); e.sleep = 9; skill(run, 'streamer_whip');
  eq(e.x - run.player.x, 2);
});

test('new natives: their signatures reuse the same upgrades and really apply', () => {
  const sig = { xp: MAXXP, moves: 3 };
  // Pipetoad: Pipe Spout passes through the first
  let run = ring('pipetoad', sig); let a = sturdy(run, 'clatterkey', 1, 0), b = sturdy(run, 'clatterkey', 3, 0);
  skill(run, 'pipe_spout'); eq([a.hp < 500, b.hp < 500], [true, true]);
  // Valvesnail: Seal Tight lasts twice as long
  for (const [tree, turns] of [[0, 4], [3, 8]]) { run = ring('valvesnail', { moves: tree }); skill(run, 'seal_tight'); eq([lead(run).buffs.guard.turns, lead(run).buffs.guard.amount], [turns, 4]); }
  // Quillbur: Bristle stuns
  run = ring('quillbur', sig); let e = sturdy(run, 'smearling', 1, 0); const hp = lead(run).hp; skill(run, 'bristle'); eq(lead(run).hp, hp, 'stunned');
  // Waxwick: Wax Dab hits sleepers harder
  run = ring('waxwick', { moves: 3 }); e = sturdy(run, 'sobwing', 1, 0); skill(run, 'wax_dab'); const awake = 500 - e.hp; e.hp = 500; e.sleep = 3; skill(run, 'wax_dab');
  eq(500 - e.hp - awake, BALANCE.signatures.sleeperBonus);
  // Tatterkite: Tail Snap pulls the target closer
  run = ring('tatterkite', sig); e = sturdy(run, 'clatterkey', 3, 0); e.sleep = 9; skill(run, 'tail_snap'); eq(e.x - run.player.x, 2);
  // Stubbin and Pipetoad: calming the team; only Stubbin's signature gives the bench the full amount
  for (const [species, move, tree, want] of [['stubbin', 'encore', 0, [60, 56]], ['stubbin', 'encore', 3, [60, 60]], ['pipetoad', 'echo_croak', 3, [60, 55]]]) {
    run = quiet([], 'calm', { party: [{ memberId: 1, species, tree: { moves: tree, stats: 0, mind: 0 } }, { memberId: 2, species: 'dolmoss' }] });
    run.team.forEach((m) => { m.sanity = 50; }); skill(run, move);
    eq(run.team.map((m) => m.sanity), want, species + ' ' + tree);
  }
  for (const [species, move, stat, amount] of [['quillbur', 'fresh_ink', 'power', 3], ['waxwick', 'harden', 'guard', 3], ['tatterkite', 'catch_wind', 'power', 4]]) {
    run = ring(species); const before = statOf(lead(run), stat); skill(run, move); eq(statOf(lead(run), stat) - before, amount, species);
  }
});

test('4th moves: stuns, sleep and weakening', () => {
  const hit = (species, move) => { const run = ring(species, { xp: MAXXP }); const e = sturdy(run, 'smearling', 1, 0); const before = lead(run).hp; skill(run, move); return { run, e, took: before - lead(run).hp }; };
  for (const [species, move] of [['patchmere', 'blanket_roll'], ['folioworm', 'binding_coil'], ['fraycoil', 'tangle'], ['waxwick', 'seal_stamp']]) eq(hit(species, move).took, 0, move + ' stuns');
  const blot = hit('smearling', 'blot_out');
  eq([blot.e.weak.amount, blot.took > 0], [2, true]);
  for (let i = 0; i < 6; i++) { lead(blot.run).hp = 99; act(blot.run, { type: 'wait' }); }
  eq(blot.e.weak, undefined, 'wears off');
});

test('native status moves: Rinse, Spot Shine, Hush and Wind Up', () => {
  let run = ring('sobwing'); lead(run).sanity = 40; skill(run, 'rinse'); eq(lead(run).sanity, 40 + BALANCE.statusMoves.rinse.sanitySelf);
  run = ring('murkglim'); run.dark = [0]; run.seen.fill(0); reveal(run); const narrow = run.visible.reduce((a, b) => a + b, 0);
  skill(run, 'spot_shine');
  ok(run.visible.reduce((a, b) => a + b, 0) > narrow * 3, 'farther sight in the dark');
  run = ring('folioworm'); run.cfg = dungeonConfig('mutterstacks'); skill(run, 'hush'); run.whisperAt = run.turn;
  const calm = lead(run).sanity; fearTurn(run); eq(lead(run).sanity, calm, 'no whisper reaches');
  const swing = (wound) => { const r = ring('clatterkey'); const e = sturdy(r, 'sobwing', 1, 0); if (wound) skill(r, 'wind_up'); skill(r, 'drum_rap'); const first = 500 - e.hp; skill(r, 'drum_rap'); return [first, 500 - e.hp - first]; };
  const [plain] = swing(false), [doubled, next] = swing(true);
  eq([doubled, next], [plain * 2, plain], 'only the next damaging move');
});

test('passives: one free choice per rank milestone ever reached; claimed ones stay', () => {
  eq([milestonesReached(19), milestonesReached(20), milestonesReached(65), choicesLeft(500, []), PASSIVE_IDS.length], [0, 1, 3, 6, 6]);
  const a = claimPassive([], 'cartographer', 45);
  eq([a.passives, choicesLeft(45, a.passives), claimPassive(a.passives, 'cartographer', 45).reason, claimPassive(a.passives, 'nope', 45).reason, claimPassive([], 'cartographer', 19).reason], [['cartographer'], 1, 'claimed', 'unknown_passive', 'no_choice']);
  let b = createBoard('p', 15);
  b = resolveJob(b, 'p', b.jobs[0], 'success').board;
  eq([b.rank, b.bestRank], [25, 25]);
  b = resolveJob(b, 'p', b.jobs[0], 'failure').board;
  eq([b.rank, b.bestRank, choicesLeft(b.bestRank, [])], [20, 25, 1], 'losing rank takes nothing away');
});

test('passives: all six work', () => {
  const withP = (id, seed = 'pas', opts = {}) => { const run = quiet([], seed, opts); run.passives = id ? [id] : []; return run; };
  // Steady Lantern
  const drain = (id) => { const run = withP(id); for (let i = 0; i < 100; i++) act(run, { type: 'wait' }); return 100 - lead(run).sanity; };
  eq([drain(null), drain('steady_lantern')], [Math.floor(25 * 0.9), Math.floor(20 * 0.9)]);
  // Warm Bench
  const rest = (id) => { const run = withP(id, 'bench', { party: TRIO() }); run.team[1].hp = 10; for (let i = 0; i < 40; i++) act(run, { type: 'wait' }); return run.team[1].hp - 10; };
  eq([rest(null), rest('warm_bench')], [10, 15]);
  // Shared Courage
  const shock = (id) => { const run = withP(id, 'shock', { party: TRIO() }); enemy(run, 'fraycoil', 1, 0); lead(run).hp = 1; act(run, { type: 'wait' }); return 100 - run.team[1].sanity; };
  ok(shock('shared_courage') <= Math.ceil(shock(null) / 2), 'halved');
  // Light Sleeper: only the first fear trap of a floor
  const frights = (id) => { const run = withP(id); const out = []; for (let i = 0; i < 2; i++) { lead(run).sanity = 100; lead(run).dread = 0; run.traps = [{ x: 1, y: 1, type: 'fear_trap', spent: false }]; springTrap(run, 1, 1); out.push(100 - lead(run).sanity); } return out; };
  eq([frights(null), frights('light_sleeper')], [[18, 18], [9, 18]]);
  // Kind Words
  const asks = (id) => { let n = 0; const run = withP(id, 'kind', {}); run.recruitable = [...NATIVE_IDS]; for (let i = 0; i < 4000; i++) { damageEnemy(run, enemy(run, 'sobwing', 5, 0, 1), 999); if (run.offer) { n++; run.offer = null; } run.log.length = 0; run.events.length = 0; } return n / 4000; };
  ok(Math.abs(asks(null) - 0.05) < 0.015 && Math.abs(asks('kind_words') - 0.10) < 0.018, 'kind words');
  // Cartographer
  const map = (id) => { const run = createRun({ rng: runRng(new Rng('map'), 1), inventory: inv.createInventory(), party: SOLO, passives: id ? [id] : [] }); const s = run.map.stairs; Object.assign(run.player, { x: s.x, y: s.y }); reveal(run); lead(run).sanity = 30; updateHallucinations(run); const view = minimapView(run); return view.stairs.x - run.warp.shift[view.stairs.y] === s.x && view.stairs.y === s.y; };
  eq([map(null), map('cartographer')], [false, true]);
});

test('save: companions from before growth start at level 1; your rank counts for milestones', () => {
  const old = snapshot({ ...game(), board: createBoard('abc', 45) });
  delete old.passives; delete old.board.bestRank;
  old.roster = { ...old.roster, members: old.roster.members.map(({ id, species, name }) => ({ id, species, name })) };
  const back = parseSave(JSON.stringify(old));
  eq([back.passives, back.board.bestRank, back.roster.members.every((m) => m.xp === 0 && m.sp === 0 && m.tree.moves === 0)], [[], 45, true]);
  eq(parseSave(JSON.stringify(snapshot({ ...game(), passives: ['cartographer', 'nope'] }))).passives, ['cartographer']);
  eq(parseSave(JSON.stringify(snapshot({ ...game(), board: { ...createBoard('abc', 0), rank: 30 } }))).board.bestRank, 30, 'repaired, not refused');
});

test('walk frames: shown for a moment after someone moves, not before', () => {
  const walking = createMotion(), shown = BALANCE.pixelArt.stepShownMs;
  eq([walking('a', 1, 1, 0), walking('a', 1, 1, 100), walking('a', 2, 1, 200), walking('a', 2, 1, 200 + shown - 1), walking('a', 2, 1, 200 + shown), walking('b', 5, 5, 200)], [false, false, true, true, false, false]);
});

// ---------------------------------------------------------------- run everything
const lines = [];
let failed = 0;
for (const t of tests) {
  try { await t.fn(); lines.push(`  PASS  ${t.name}`); }
  catch (e) { failed++; lines.push(`  FAIL  ${t.name}\n     ${String(e && e.message).replace(/\n/g, '\n     ')}`); }
}
const summary = `${tests.length - failed} passed, ${failed} failed (${tests.length} tests)`;
const report = lines.join('\n') + '\n\n' + summary;
if (IN_NODE) { console.log(report); process.exitCode = failed ? 1 : 0; }
else { const out = document.getElementById('out'); if (out) out.textContent = 'RESULT ' + summary + '\n' + report; }