// Rules tests, no framework.   Run:  node tests/run.mjs        (Node 18 or newer; exits 1 on failure)
// The same file also runs in the browser: open http://localhost:8080/tests/run-browser.html
// Covers the game's pure modules (no DOM): inventory, presets, dungeon rules, determinism,
// the save and suspend save, names and settings.

const IN_NODE = typeof process !== 'undefined' && !!(process.versions && process.versions.node);

import { Rng } from '../core/rng.js';
import { BALANCE } from '../data/balance.js';
import { ITEMS, ITEM_BY_ID } from '../data/items.js';
import { JOBS, JOB_BY_ID } from '../data/jobs.js';
import * as inv from '../systems/inventory.js';
import * as prep from '../systems/prep.js';
import { createRun, startFloor, act, applyOutcome, runRng } from '../systems/run.js';
import { generateFloor, populateFloor } from '../systems/dungeon-gen.js';
import { bfs, roomIndexAt } from '../systems/grid.js';
import { serializeRun, deserializeRun } from '../systems/suspend.js';
import { snapshot, parseSave, loadPlan, applyLostRun, consumeSuspend } from '../systems/save.js';
import { validateName, cleanName } from '../systems/names.js';
import { defaultSettings, sanitizeSettings } from '../systems/settings.js';
import { createRoster, addToTeam, removeFromTeam, makeLead, rename, recordJobSuccess, clearPendingJoin, copyNumber, labelFor, isValidRoster } from '../systems/roster.js';
import { partyFromRoster, lead, swapChoices } from '../systems/team.js';
import { SPECIES, SPECIES_BY_ID, STARTER_IDS } from '../data/species.js';
import { SPRITES } from '../data/sprites.js';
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

const C = BALANCE.dungeon;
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
// a run with the enemies removed, so the test controls what happens
function quiet(ids = [], seed = 'rules', opts = {}) {
  const run = createRun({ rng: new Rng(seed).fork('dungeon'), inventory: inventory({ satchel: ids, ...opts }), party: opts.party || SOLO, job: null });
  run.enemies = []; run.items = []; run.target = null; run.events.length = 0;
  return run;
}
const enemy = (run, type, dx, dy, hp) => {
  const e = { id: 100 + run.enemies.length, type, x: run.player.x + dx, y: run.player.y + dy, hp: hp || C.enemies[type].hp, maxHp: C.enemies[type].hp, sleep: 0 };
  run.enemies.push(e); return e;
};

// ======================================================= items and inventory
test('items: the approved names only, no food, every item has both languages', () => {
  eq(ITEMS.map((i) => i.name.en), ['Mending Paste', 'Keen Drop', 'Keen Flask', 'Ember Knot', 'Home Thread', 'Flashpowder Twist', 'Nodding Powder', 'Sling Pebble', 'Faded Crownpiece', 'Starglass Shard']);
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
      ok(sp.enemies.length >= 4 && sp.enemies.length <= 8 && sp.items.length >= 3 && sp.items.length <= 6, 'spawns');
      ok(sp.enemies.every((e) => roomIndexAt(map, e.x, e.y) !== map.startRoom), 'start room clear');
      ok(sp.items.every((i) => ITEM_BY_ID[i.id]), 'loot ids');
      ok((floor === C.targetFloor) === (sp.target !== null), 'target');
    }
  }
});

test('dungeon: no hunger; turns, Strike, Wave, Focus and no free attack', () => {
  let run = quiet();
  ok(!('hunger' in run.player), 'hunger is gone');
  eq([lead(run).hp, lead(run).focus.strike, lead(run).focus.wave], [70, 15, 8]);
  for (let i = 0; i < 300; i++) act(run, { type: 'wait' });
  eq([lead(run).hp, run.outcome], [70, null], 'waiting never hurts');
  run = quiet(); let e = enemy(run, 'stalker', 0, 1); run.player.facing = 'down';
  act(run, { type: 'strike' });
  eq([e.hp, lead(run).focus.strike], [C.enemies.stalker.hp - 15, 14]);
  lead(run).focus.strike = 0;
  const r = act(run, { type: 'strike' });
  eq([r.ok, r.turn, r.reason], [false, false, 'no_focus']);
  run = quiet(); e = enemy(run, 'crawler', 1, 0);
  const m = act(run, { type: 'move', dir: 'right' });
  eq([m.turn, e.hp], [false, C.enemies.crawler.hp], 'moving into an enemy never attacks');
  run = quiet(); const ws = [enemy(run, 'brute', 1, 0), enemy(run, 'brute', -1, 0), enemy(run, 'brute', 0, -1)];
  act(run, { type: 'wave' });
  eq([ws.map((x) => x.hp), lead(run).focus.wave], [[35, 35, 35], 7]);
  run = quiet(); enemy(run, 'stalker', 0, 1);
  act(run, { type: 'wait' });
  eq(lead(run).hp, 70 - C.enemies.stalker.damage);
});

test('dungeon: item effects', () => {
  const run = quiet(['mending_paste', 'keen_drop', 'keen_flask', 'flashpowder_twist', 'nodding_powder', 'sling_pebble', 'faded_crownpiece']);
  lead(run).hp = 20; act(run, { type: 'use', slot: 0 }); eq(lead(run).hp, 50);
  lead(run).focus.strike = 2;
  eq(act(run, { type: 'use', slot: 1 }).needs, 'move');
  act(run, { type: 'use', slot: 1, move: 'strike' }); eq(lead(run).focus.strike, 12);
  lead(run).focus = { strike: 1, wave: 1 }; act(run, { type: 'use', slot: 2 }); eq(lead(run).focus, { strike: 15, wave: 8 });
  let e = enemy(run, 'brute', 0, 1); run.player.facing = 'down';
  act(run, { type: 'use', slot: 3 }); eq(e.hp, C.enemies.brute.hp - 30);
  run.enemies = []; e = enemy(run, 'crawler', 1, 0); act(run, { type: 'use', slot: 4 }); eq(e.sleep, 4);
  run.enemies = []; e = enemy(run, 'crawler', 2, 0); run.player.facing = 'right';
  act(run, { type: 'throw', slot: 5 }); eq([e.hp, run.inventory.satchel.includes('sling_pebble')], [C.enemies.crawler.hp - 10, false]);
  eq(act(run, { type: 'use', slot: 6 }).ok, false);
  const out = quiet(['home_thread', 'mending_paste']); act(out, { type: 'use', slot: 0 });
  eq([out.outcome, out.inventory.satchel.includes('mending_paste')], ['escaped', true]);
});

test('dungeon: the Ember Knot triggers before you fall (stay in at 50% HP), once', () => {
  const run = quiet(['ember_knot']);
  lead(run).hp = 1; enemy(run, 'brute', 1, 0);
  act(run, { type: 'wait' });
  eq([run.outcome, lead(run).hp, run.inventory.satchel.includes('ember_knot')], [null, 35, false]);
  lead(run).hp = 1; act(run, { type: 'wait' });
  eq([run.outcome, run.cause], ['defeat', { src: 'enemy', type: 'brute' }]);
});

test('dungeon: stairs, target and outcomes (job reward to wallet and Keeping House)', () => {
  let run = quiet(); startFloor(run, 3); run.enemies = []; run.items = [];
  run.target = { x: run.player.x - 1, y: run.player.y }; run.map.stairs = { x: run.player.x + 1, y: run.player.y };
  act(run, { type: 'move', dir: 'right' }); eq(run.outcome, null);
  for (const dir of ['left', 'left', 'right', 'right']) act(run, { type: 'move', dir });
  eq([run.targetTaken, run.outcome], [true, 'cleared']);
  run = quiet(['mending_paste']); run.job = JOBS[0]; run.outcome = 'cleared';
  const o = applyOutcome(run);
  eq([o.inventory.wallet, o.inventory.storage.faded_crownpiece, o.inventory.satchel[0]], [300 + JOBS[0].rewardMoney, 1, 'mending_paste']);
  run = quiet(['mending_paste'], 'x', { wallet: 80 }); run.outcome = 'defeat';
  const d = applyOutcome(run);
  eq([filled(d.inventory).length, d.inventory.wallet, d.result.lost.items], [0, 0, ['mending_paste']]);
});

// ======================================================= determinism
const picture = (run) => JSON.stringify([run.floor, Array.from(run.map.tiles).join(''), run.map.stairs, run.enemies, run.items, run.target]);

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
  if (k < 6) return { type: 'move', dir: rng.pick(['up', 'down', 'left', 'right']) };
  if (k === 6) return { type: 'strike' };
  if (k === 7) return { type: 'wave' };
  if (k === 8) return { type: 'use', slot: rng.int(0, 4), move: 'strike' };
  return { type: 'wait' };
}

test('suspend save: a restored run behaves exactly like the original (30 runs, incl. later floors)', () => {
  for (let n = 0; n < 30; n++) {
    const original = createRun({ rng: runRng(new Rng('suspend-' + n), 1), inventory: inventory({ satchel: ['mending_paste', 'keen_drop', 'ember_knot', 'nodding_powder', 'sling_pebble'] }), party: TRIO(), job: JOBS[n % 3] });
    const rng = new Rng('actions-' + n);
    for (let i = 0; i < 40 && !original.outcome; i++) act(original, randomAction(rng));
    const text = JSON.stringify(serializeRun(original));
    const restored = deserializeRun(JSON.parse(text), { cfg: C, jobById: JOB_BY_ID });
    eq(JSON.stringify(serializeRun(restored)), text, 'round trip');
    eq(restored.job && restored.job.id, original.job && original.job.id);
    const more = new Rng('more-' + n);
    for (let i = 0; i < 150 && !original.outcome; i++) { const a = randomAction(more); act(original, a); act(restored, a); }
    if (!original.outcome) { startFloor(original, Math.min(3, original.floor + 1)); startFloor(restored, Math.min(3, restored.floor + 1)); }
    eq(JSON.stringify(serializeRun(restored)), JSON.stringify(serializeRun(original)), `run ${n} diverged`);
  }
});

test('suspend save: damaged data is rejected', () => {
  for (const bad of [null, {}, { v: 1 }, { v: 2 }, { v: 2, team: [] }]) {
    let threw = false;
    try { deserializeRun(bad, { cfg: C, jobById: JOB_BY_ID }); } catch (e) { threw = true; }
    ok(threw, 'should throw for ' + JSON.stringify(bad));
  }
});

// ======================================================= the save slot
const game = () => ({ name: '지우', seed: 'abc', runCount: 4, roster: fullRoster('origale'), inventory: inventory({ satchel: ['keen_drop'], storage: { mending_paste: 2 }, wallet: 210, bank: 50 }), job: 'moon_charm', presets: [{ name: 'Long', items: preset(['mending_paste', 3]) }, null, null], lastRun: { items: preset(['keen_drop', 1]) } });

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
    [0, 0, 50, { mending_paste: 2 }, { items: ['keen_drop'], money: 210 }, 'town']);
  const suspended = parseSave(JSON.stringify(snapshot(game(), { runInProgress: true, suspend: { v: 1 } })));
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
    ok(m.steps === 64, `${name}: ${m.steps} steps`);
    ok(m.events.length > 30 && m.events[0].step === 0, `${name}: events`);
  }
  eq(Object.keys(SCENE_MUSIC), ['title', 'name', 'starter', 'town', 'prep', 'dungeon', 'results', 'lost']);
  ok(Object.values(SCENE_MUSIC).every((n) => n === null || TRACKS[n]), 'unknown track');
});

test('sounds: every effect is short and well formed', () => {
  for (const [name, parts] of Object.entries(SFX)) {
    ok(parts.every((n) => n.d > 0 && n.at >= 0 && n.at + n.d <= 1 && n.v > 0 && n.v <= 1 && n.f > 0 && n.f2 > 0), name);
  }
});

// ======================================================= companions
test('species: three starters, numbers from balance.js, three starting moves each, no types yet', () => {
  eq(STARTER_IDS, ['dolmoss', 'origale', 'patchmere']);
  eq(SPECIES.map((s) => [s.hp, s.moves.length, s.types.length]), [[70, 3, 0], [52, 3, 0], [62, 3, 0]]);
});

test('sprites: every companion has a 24x24 picture using only its palette', () => {
  for (const s of SPECIES) {
    const sp = SPRITES[s.id];
    ok(sp.rows.length === 24, `${s.id}: ${sp.rows.length} rows`);
    sp.rows.forEach((row, y) => ok(row.length === 24 && [...row].every((ch) => ch === '.' || sp.palette[ch]), `${s.id} row ${y}: "${row}"`));
  }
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
  const four = { ...fullRoster(), members: [...fullRoster().members, { id: 4, species: 'origale', name: '' }], nextId: 5 };
  eq([addToTeam(four, 4).reason, makeLead(four, 4).reason], ['team_full', 'team_full']);
  eq([copyNumber(four, 2), copyNumber(four, 4)], [1, 2]);
  eq([labelFor({ name: '', number: 2 }, 'Origale'), labelFor({ name: '', number: 1 }, 'Origale'), labelFor({ name: 'Kite', number: 1 }, 'Origale')], ['Origale 2', 'Origale', 'Kite']);
  eq(rename(r, 1, '  돌돌 ').roster.members[0].name, '돌돌');
  eq(rename(rename(r, 1, 'Rocky').roster, 1, '').roster.members[0].name, '', 'empty brings the species name back');
  eq([rename(r, 1, 'x!').reason, rename(r, 1, 'abcdefghijk').reason, rename(r, 9, 'a').reason], ['bad_chars', 'too_long', 'unknown_member']);
});

// ======================================================= the tag team in the dungeon
test('team: everyone enters at full strength in team order', () => {
  const run = quiet([], 'team', { party: partyFromRoster(makeLead(fullRoster(), 3).roster) });
  eq(run.team.map((m) => [m.species, m.hp, m.sanity, m.focus.strike, m.fainted]), [['patchmere', 62, 100, 15, false], ['dolmoss', 70, 100, 15, false], ['origale', 52, 100, 15, false]]);
  eq(run.active, 0);
});

test('team: swapping costs one turn, Focus and HP belong to each companion', () => {
  const run = quiet([], 'swap', { party: TRIO() });
  act(run, { type: 'strike' });
  const turn = run.turn;
  const r = act(run, { type: 'swap', to: 2 });
  eq([r.turn, run.turn, run.active, lead(run).focus.strike, run.team[0].focus.strike], [true, turn + 1, 2, 15, 14]);
  const e = enemy(run, 'stalker', 1, 0);
  const before = lead(run).hp;
  act(run, { type: 'swap', to: 1 });
  eq([e.type, lead(run).hp, run.team[2].hp], ['stalker', lead(run).maxHp - C.enemies.stalker.damage, before], 'the newcomer takes the hit');
  const bad = act(run, { type: 'swap', to: 1 });
  eq([bad.ok, bad.turn, act(run, { type: 'swap', to: 7 }).ok], [false, false, false]);
});

test('team: a fainted companion is replaced for free; all fainted = the run fails', () => {
  const run = quiet([], 'faint', { party: TRIO() });
  enemy(run, 'brute', 1, 0);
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
  enemy(run, 'brute', 1, 0);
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