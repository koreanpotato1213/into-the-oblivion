// Rules tests, no framework.   Run:  node tests/run.mjs        (Node 18 or newer; exits 1 on failure)
// The same file also runs in the browser: open http://localhost:8080/tests/run-browser.html
//
// Covers: inventory rules, preset Apply, A/B fairness (same seed -> same dungeons, drops, prices),
// and a telemetry CSV row. Only the game's pure modules are imported (no DOM).

const IN_NODE = typeof process !== 'undefined' && !!(process.versions && process.versions.node);
const BOM = String.fromCharCode(0xFEFF);

// core/state.js reads window/navigator when it loads. Node has neither, so give it minimal stand-ins.
if (typeof window === 'undefined') globalThis.window = { location: { search: '?v=a' } };
if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { language: 'en' }, configurable: true });
console.info = () => {}; // the game logs boot/run info; keep the test output clean

import { Rng } from '../core/rng.js';
import { BALANCE } from '../data/balance.js';
import { ITEMS, ITEM_BY_ID } from '../data/items.js';
import { JOBS } from '../data/jobs.js';
import * as inv from '../systems/inventory.js';
import * as prep from '../systems/prep.js';
import { createRun, act, startFloor, applyOutcome, runRng } from '../systems/run.js';
import * as telemetry from '../systems/telemetry.js';
const { state, setVersion, startRun } = await import('../core/state.js');

// ---------------------------------------------------------------- mini harness
const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const ok = (cond, msg) => { if (!cond) throw new Error(msg || 'assertion failed'); };
const eq = (got, want, msg) => {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g !== w) throw new Error(`${msg || 'not equal'}\n     got  ${g}\n     want ${w}`);
};

async function readProjectFile(rel) {
  if (IN_NODE) return (await import('node:fs/promises')).readFile(new URL('../' + rel, import.meta.url), 'utf8');
  return (await fetch('/' + rel)).text();
}
async function listProjectFiles(dir) {
  if (IN_NODE) return (await import('node:fs/promises')).readdir(new URL('../' + dir + '/', import.meta.url));
  return (await (await fetch('/__files.json')).json()).filter((f) => f.startsWith(dir + '/')).map((f) => f.slice(dir.length + 1));
}

// ---------------------------------------------------------------- helpers
const SLOTS = BALANCE.toolbox.slots;
const BUYABLE = ITEMS.filter((i) => i.buy !== null);

function inventory({ toolbox = [], storage = {}, wallet = 300, bank = 0 } = {}) {
  let s = inv.createInventory();
  for (const id of toolbox) { const r = inv.add(s, id); if (!r.ok) throw new Error('setup: ' + r.reason); s = r.state; }
  return { ...s, storage: { ...storage }, wallet, bank };
}
const filled = (s) => s.toolbox.filter((x) => x !== null);
const tally = (ids) => ids.reduce((o, id) => { o[id] = (o[id] || 0) + 1; return o; }, {});
function totals(s) { // items per id across Toolbox + Storage
  const t = tally(filled(s));
  for (const [id, n] of Object.entries(s.storage)) t[id] = (t[id] || 0) + n;
  return t;
}
const sortKeys = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
const byCatalogue = (a, b) => ITEMS.findIndex((i) => i.id === a.id) - ITEMS.findIndex((i) => i.id === b.id);
function invariants(s, where) {
  ok(s.toolbox.length === SLOTS, `${where}: Toolbox must stay ${SLOTS} slots`);
  ok(filled(s).length <= SLOTS, `${where}: more than ${SLOTS} items`);
  ok(s.toolbox.every((x) => x === null || ITEM_BY_ID[x]), `${where}: unknown item in a slot`);
  ok(Object.values(s.storage).every((n) => Number.isInteger(n) && n > 0), `${where}: bad Storage count`);
  ok(Number.isInteger(s.wallet) && s.wallet >= 0 && Number.isInteger(s.bank) && s.bank >= 0, `${where}: negative money`);
}

// a run with the enemies removed, so the test controls what happens
function quietRun(inventoryState, seed = 'rules') {
  const run = createRun({ rng: new Rng(seed).fork('dungeon'), inventory: inventoryState, job: null });
  run.enemies = []; run.items = []; run.target = null; run.events.length = 0;
  return run;
}

// ================================================================ INVENTORY RULES
test('inventory: the starting state matches the brief', () => {
  const s = inv.createInventory();
  eq(s.toolbox, Array(16).fill(null), 'Toolbox is 16 empty slots');
  eq([s.wallet, s.bank], [300, 0], 'wallet 300, bank 0');
  eq(sortKeys(s.storage), sortKeys({ apple: 3, berry: 2, ether: 2, revive_seed: 1, escape_orb: 1, gold_nugget: 1 }), 'Storage contents');
});

test('inventory: a full Toolbox blocks pickup (add)', () => {
  const full = inventory({ toolbox: Array(SLOTS).fill('berry') });
  ok(inv.isFull(full), 'Toolbox is full');
  const r = inv.add(full, 'apple');
  eq([r.ok, r.reason], [false, 'toolbox_full']);
  eq(filled(full).length, SLOTS, 'nothing changed');
});

test('inventory: a full Toolbox blocks pickup in the dungeon (item stays, "Toolbox full")', () => {
  const run = quietRun(inventory({ toolbox: Array(SLOTS).fill('berry') }));
  const p = run.player;
  run.items.push({ x: p.x + 1, y: p.y, id: 'apple' });
  act(run, { type: 'move', dir: 'right' });
  eq(run.items.length, 1, 'the item is still on the floor');
  eq(run.log[run.log.length - 1].key, 'log.toolboxFull');
  ok(run.events.includes('full'), 'a "full" feedback event was emitted');
  eq(filled(run.inventory).length, SLOTS, 'Toolbox unchanged');
});

test('inventory: a full Toolbox blocks buying and withdrawing (and costs nothing)', () => {
  const full = inventory({ toolbox: Array(SLOTS).fill('berry'), wallet: 1000, storage: { apple: 2 } });
  const buy = inv.buy(full, 'apple');
  eq([buy.ok, buy.reason], [false, 'toolbox_full']);
  const wd = inv.withdraw(full, 'apple');
  eq([wd.ok, wd.reason], [false, 'toolbox_full']);
  eq([full.wallet, full.storage.apple], [1000, 2], 'wallet and Storage untouched');
});

test('inventory: freeing a slot lets you buy and pick up again', () => {
  const full = inventory({ toolbox: Array(SLOTS).fill('berry'), wallet: 500 });
  const d = inv.deposit(full, 0);
  ok(d.ok, 'deposit works');
  const b = inv.buy(d.state, 'apple');
  ok(b.ok, 'buy works with a free slot');
  eq(b.state.wallet, 500 - ITEM_BY_ID.apple.buy);
});

test('inventory: defeat loses ALL Toolbox items and ALL wallet money (Storage and bank are safe)', () => {
  const s = inventory({ toolbox: ['apple', 'ether', 'gold_nugget', 'berry'], wallet: 123, bank: 77, storage: { apple: 2, elixir: 1 } });
  const r = inv.loseAllOnDefeat(s);
  eq(r.state.toolbox, Array(SLOTS).fill(null), 'Toolbox empty');
  eq(r.state.wallet, 0, 'wallet 0');
  eq([r.state.bank, r.state.storage], [77, { apple: 2, elixir: 1 }], 'bank and Storage kept');
  eq([r.lost.items, r.lost.money], [['apple', 'ether', 'gold_nugget', 'berry'], 123], 'what was lost is reported');
});

test('inventory: defeat in a real run (engine path) loses Toolbox and wallet', () => {
  const start = inventory({ toolbox: ['apple', 'berry', 'ether'], wallet: 250, bank: 40, storage: { apple: 1 } });
  const run = quietRun(start);
  run.player.hp = 1; run.player.hunger = 0; // starvation kills on the next turn; no Revive Seed carried
  act(run, { type: 'wait' });
  eq(run.outcome, 'defeat');
  const out = applyOutcome(run);
  eq(out.inventory.toolbox, Array(SLOTS).fill(null), 'Toolbox empty');
  eq([out.inventory.wallet, out.inventory.bank, out.inventory.storage], [0, 40, { apple: 1 }]);
  eq(out.result.itemsLost, 3, 'itemsLost counts the Toolbox items');
});

test('inventory: clearing or escaping keeps the Toolbox and the wallet', () => {
  for (const outcome of ['cleared', 'escaped']) {
    const run = quietRun(inventory({ toolbox: ['apple'], wallet: 99 }));
    run.outcome = outcome;
    const out = applyOutcome(run);
    eq([out.inventory.toolbox[0], out.inventory.wallet], ['apple', 99], outcome);
  }
});

test('inventory: deposit/withdraw/transfers keep totals; every operation obeys the rules (3000 random ops)', () => {
  const rng = new Rng('inventory-fuzz');
  let s = inventory({ toolbox: ['apple', 'ether'], storage: { apple: 3, berry: 2 }, wallet: 600, bank: 100 });
  const ids = ITEMS.map((i) => i.id);
  for (let step = 0; step < 3000; step++) {
    const before = JSON.stringify(s);
    const itemsBefore = totals(s), moneyBefore = s.wallet + s.bank;
    const op = rng.int(0, 7);
    let r, expectItems = { ...itemsBefore }, expectMoney = moneyBefore, label;
    if (op === 0) { label = 'deposit'; r = inv.deposit(s, rng.int(0, SLOTS - 1)); }
    else if (op === 1) { label = 'withdraw'; r = inv.withdraw(s, rng.pick(ids)); }
    else if (op === 2) { label = 'depositMoney'; r = inv.depositMoney(s, rng.int(1, 200)); }
    else if (op === 3) { label = 'withdrawMoney'; r = inv.withdrawMoney(s, rng.int(1, 200)); }
    else if (op === 4) { label = 'add'; const id = rng.pick(ids); r = inv.add(s, id); if (r.ok) expectItems[id] = (expectItems[id] || 0) + 1; }
    else if (op === 5) { label = 'buy'; const id = rng.pick(ids); r = inv.buy(s, id); if (r.ok) { expectItems[id] = (expectItems[id] || 0) + 1; expectMoney -= ITEM_BY_ID[id].buy; } }
    else if (op === 6) { label = 'sellToolbox'; const slot = rng.int(0, SLOTS - 1); const id = s.toolbox[slot]; r = inv.sell(s, 'toolbox', slot); if (r.ok) { expectItems[id]--; expectMoney += ITEM_BY_ID[id].sell; } }
    else { label = 'sellStorage'; const id = rng.pick(ids); r = inv.sell(s, 'storage', id); if (r.ok) { expectItems[id]--; expectMoney += ITEM_BY_ID[id].sell; } }
    eq(JSON.stringify(s), before, `${label} mutated its input state (step ${step})`);
    if (r.ok) {
      const after = r.state;
      invariants(after, `${label} step ${step}`);
      for (const id of Object.keys(expectItems)) if (expectItems[id] === 0) delete expectItems[id];
      eq(sortKeys(totals(after)), sortKeys(expectItems), `${label}: item totals (step ${step})`);
      if (label === 'deposit' || label === 'withdraw') eq(after.wallet + after.bank, moneyBefore, `${label} must not change money`);
      if (label === 'depositMoney' || label === 'withdrawMoney') eq(sortKeys(totals(after)), sortKeys(itemsBefore), `${label} must not change items`);
      eq(after.wallet + after.bank, expectMoney, `${label}: money (step ${step})`);
      s = after;
    } else {
      ok(typeof r.reason === 'string', `${label} failed without a reason`);
    }
  }
});

test('inventory: buying and selling use exactly the listed prices', () => {
  for (const item of ITEMS) {
    if (item.buy !== null) {
      const b = inv.buy(inventory({ wallet: 5000 }), item.id);
      eq(5000 - b.state.wallet, item.buy, `buy ${item.id}`);
    } else {
      eq(inv.buy(inventory({ wallet: 5000 }), item.id).reason, 'not_for_sale', `${item.id} is not for sale`);
    }
    const sold = inv.sell(inventory({ toolbox: [item.id], wallet: 0 }), 'toolbox', 0);
    eq(sold.state.wallet, item.sell, `sell ${item.id}`);
  }
  eq(inv.buy(inventory({ wallet: 5 }), 'apple').reason, 'not_enough_money');
});

// ================================================================ PRESET APPLY
const preset = (...pairs) => pairs.map(([id, qty]) => ({ id, qty }));

test('preset Apply: deposits valuables and every Toolbox item not in the preset (and surplus copies)', () => {
  const s = inventory({ toolbox: ['gold_nugget', 'shiny_gem', 'berry', 'apple', 'apple', 'apple', 'apple'], storage: {}, wallet: 0 });
  const r = prep.applyPreset(s, preset(['apple', 3]));
  eq(tally(filled(r.state)), { apple: 3 }, 'only the 3 Apples stay');
  eq(sortKeys(r.state.storage), sortKeys({ gold_nugget: 1, shiny_gem: 1, berry: 1, apple: 1 }), 'everything else is in Storage');
  eq(prep.tally(r.summary.deposited), [{ id: 'apple', n: 1 }, { id: 'berry', n: 1 }, { id: 'gold_nugget', n: 1 }, { id: 'shiny_gem', n: 1 }].sort((a, b) => byCatalogue(a, b)));
});

test('preset Apply: withdraws from Storage first, and buys nothing when Storage has enough', () => {
  const s = inventory({ storage: { apple: 3, ether: 2, revive_seed: 1 }, wallet: 300 });
  const r = prep.applyPreset(s, preset(['apple', 3], ['ether', 2], ['revive_seed', 1]));
  eq(tally(filled(r.state)), { apple: 3, ether: 2, revive_seed: 1 });
  eq([r.summary.bought.length, r.summary.spent, r.state.wallet, r.summary.missing], [0, 0, 300, []]);
  eq(r.state.storage, {}, 'Storage is empty now');
});

test('preset Apply: buys what is missing at the normal shop prices', () => {
  const s = inventory({ storage: {}, wallet: 1000 });
  const r = prep.applyPreset(s, preset(['apple', 2], ['elixir', 1]));
  const cost = 2 * ITEM_BY_ID.apple.buy + ITEM_BY_ID.elixir.buy;
  eq([r.summary.spent, r.state.wallet], [cost, 1000 - cost]);
  eq(tally(filled(r.state)), { apple: 2, elixir: 1 });
  eq(r.summary.bought.map((b) => b.price), [ITEM_BY_ID.apple.buy, ITEM_BY_ID.apple.buy, ITEM_BY_ID.elixir.buy], 'each purchase paid the listed price');
  eq(r.summary.missing, [], 'nothing missing');
});

test('preset Apply: warns when money is short (what is missing, and why)', () => {
  const s = inventory({ storage: {}, wallet: 100 });
  const wanted = preset(['apple', 1], ['elixir', 1]);
  const r = prep.applyPreset(s, wanted);
  eq(r.summary.missing, [{ id: 'elixir', qty: 1, reason: 'not_enough_money' }]);
  eq(prep.shortfall(r.state, wanted), [{ id: 'elixir', qty: 1 }], 'the live warning agrees');
  eq(tally(filled(r.state)), { apple: 1 }, 'bought what it could afford');
  ok(r.state.wallet >= 0, 'never overspends');
});

test('preset Apply: with little money it buys in preset order and lists the rest as missing', () => {
  const r = prep.applyPreset(inventory({ storage: {}, wallet: 70 }), preset(['apple', 3]));
  eq([r.summary.bought.length, r.state.wallet], [2, 70 - 2 * ITEM_BY_ID.apple.buy]);
  eq(r.summary.missing, [{ id: 'apple', qty: 1, reason: 'not_enough_money' }]);
});

test('preset Apply: never exceeds 16 slots (400 random cases incl. presets bigger than the Toolbox)', () => {
  const rng = new Rng('preset-fuzz');
  const allIds = ITEMS.map((i) => i.id);
  const editable = ITEMS.filter((i) => i.category !== 'valuables').map((i) => i.id);
  for (let n = 0; n < 400; n++) {
    const tb = Array.from({ length: rng.int(0, SLOTS) }, () => rng.pick(allIds));
    const storage = {};
    ITEMS.forEach((i) => { if (rng.chance(0.5)) storage[i.id] = rng.int(1, 6); });
    const wallet = rng.int(0, 3000);
    const s = inventory({ toolbox: tb, storage, wallet });
    const wanted = {};
    const size = rng.int(0, 22); // sometimes more than 16 on purpose
    for (let k = 0; k < size; k++) { const id = rng.pick(editable); wanted[id] = (wanted[id] || 0) + 1; }
    const items = Object.entries(wanted).map(([id, qty]) => ({ id, qty })).sort(byCatalogue);
    const before = JSON.stringify(s);
    const r = prep.applyPreset(s, items);
    eq(JSON.stringify(s), before, 'Apply must not mutate its input');
    invariants(r.state, `case ${n}`);
    ok(filled(r.state).length <= SLOTS, `case ${n}: ${filled(r.state).length} items in the Toolbox`);
    const after = tally(filled(r.state));
    for (const [id, c] of Object.entries(after)) ok(c <= (wanted[id] || 0), `case ${n}: carries more ${id} than the preset asks for`);
    ok(!filled(r.state).some((id) => ITEM_BY_ID[id].category === 'valuables'), `case ${n}: valuables left in the Toolbox`);
    eq(r.state.wallet, wallet - r.summary.spent, `case ${n}: wallet accounting`);
    const itemsBefore = Object.values(totals(s)).reduce((a, b) => a + b, 0);
    const itemsAfter = Object.values(totals(r.state)).reduce((a, b) => a + b, 0);
    eq(itemsAfter, itemsBefore + r.summary.bought.length, `case ${n}: items are only created by buying`);
    // a preset that wants more than 16 items is either filled to the brim or the shortfall is reported (any reason)
    if (prep.presetTotal(items) > SLOTS) ok(filled(r.state).length === SLOTS || r.summary.missing.length > 0, `case ${n}: an oversize preset must be capped or reported`);
  }
});

test('preset Apply: a preset bigger than the Toolbox is capped at 16 and the overflow is reported as "toolbox_full"', () => {
  const rich = inventory({ storage: { apple: 20, berry: 20 }, wallet: 99999 });
  const r = prep.applyPreset(rich, preset(['apple', 12], ['berry', 10])); // 22 wanted, 16 slots
  eq(filled(r.state).length, SLOTS, 'filled to exactly 16');
  eq(tally(filled(r.state)), { apple: 12, berry: 4 }, 'preset order decides what fits');
  eq(r.summary.missing, [{ id: 'berry', qty: 6, reason: 'toolbox_full' }], 'the overflow is listed');
  eq(r.summary.bought.length, 0, 'it does not buy what it cannot carry');
  eq(r.state.wallet, 99999, 'no money spent');
});

test('preset Apply: running it twice moves nothing the second time', () => {
  const s = inventory({ toolbox: ['berry', 'gold_nugget'], storage: { apple: 2 }, wallet: 200 });
  const wanted = preset(['apple', 3]);
  const once = prep.applyPreset(s, wanted);
  const twice = prep.applyPreset(once.state, wanted);
  eq([twice.summary.deposited.length, twice.summary.withdrawn.length, twice.summary.bought.length], [0, 0, 0]);
  eq(twice.state, once.state);
});

test('preset Apply: equals doing the same steps by hand with the Version A functions', () => {
  const s = inventory({ storage: { apple: 3, berry: 2 }, wallet: 300 });
  let hand = s;
  for (let i = 0; i < 3; i++) hand = inv.withdraw(hand, 'apple').state;
  hand = inv.buy(inv.buy(hand, 'ether').state, 'ether').state;
  const r = prep.applyPreset(s, preset(['apple', 3], ['ether', 2]));
  eq([r.state.toolbox, r.state.storage, r.state.wallet], [hand.toolbox, hand.storage, hand.wallet]);
});

test('presets: valuables never go into a preset, and a preset cannot be edited beyond the Toolbox size', () => {
  eq(prep.presetFromToolbox(inventory({ toolbox: ['gold_nugget', 'apple', 'apple', 'ether'] })), preset(['apple', 2], ['ether', 1]));
  eq(prep.adjustItem([], 'shiny_gem', 1, SLOTS).reason, 'not_allowed');
  eq(prep.adjustItem(preset(['apple', SLOTS]), 'berry', 1, SLOTS).reason, 'preset_full');
  let items = [];
  for (let i = 0; i < 40; i++) { const r = prep.adjustItem(items, 'apple', 1, SLOTS); if (r.ok) items = r.items; }
  eq(prep.presetTotal(items), SLOTS, 'stops at 16');
});

// ================================================================ FAIRNESS (A vs B)
function snapshot(run) {
  return {
    floor: run.floor, w: run.map.w, h: run.map.h, tiles: Array.from(run.map.tiles).join(''),
    rooms: run.map.rooms, start: run.map.start, stairs: run.map.stairs,
    enemies: run.enemies.map((e) => [e.type, e.x, e.y, e.hp, e.maxHp]),
    items: run.items.map((i) => [i.id, i.x, i.y]),
    target: run.target
  };
}
// Build run `runIndex` exactly the way the Dungeon scene does, for the given game version.
function dungeonsFor(version, seed, runIndex) {
  state.seed = seed;
  setVersion(version);
  startRun();
  ok(state.version === version, 'the version was set');
  const run = createRun({ rng: runRng(state.rng, runIndex), inventory: state.inventory, job: null });
  const floors = [snapshot(run)];
  for (const f of [2, 3]) { startFloor(run, f); floors.push(snapshot(run)); }
  return floors;
}
const SEEDS = ['alpha', 'demo', '12345', '테스트', 'seed with spaces', '0'];

test('fairness: with the same seed, versions A and B generate identical dungeons, enemies and item drops', () => {
  for (const seed of SEEDS) {
    for (let runIndex = 1; runIndex <= 6; runIndex++) {
      const a = dungeonsFor('a', seed, runIndex);
      const b = dungeonsFor('b', seed, runIndex);
      eq(a, b, `seed "${seed}", run ${runIndex}: A and B differ`);
      ok(a[0].enemies.length >= 4 && a[2].target !== null && a[0].target === null, 'sanity: the data is real');
    }
  }
});

test('fairness: different seeds and different run numbers do give different dungeons (the check is not vacuous)', () => {
  const tiles = (seed, i) => dungeonsFor('a', seed, i)[0].tiles;
  ok(tiles('alpha', 1) !== tiles('demo', 1), 'different seed, same layout?');
  ok(tiles('alpha', 1) !== tiles('alpha', 2), 'different run number, same layout?');
  eq(tiles('alpha', 3), tiles('alpha', 3), 'same seed and run number repeat exactly');
});

test('fairness: shop prices and stock are identical in A and B (and equal the item list)', () => {
  const table = (version) => {
    state.seed = 'prices'; setVersion(version); startRun();
    const wallet = 10000;
    const rich = { ...state.inventory, wallet };
    return ITEMS.map((i) => { const r = inv.buy(rich, i.id); return [i.id, r.ok ? wallet - r.state.wallet : r.reason]; });
  };
  const a = table('a'), b = table('b');
  eq(a, b, 'price/stock table differs between A and B');
  eq(a.filter(([, p]) => typeof p === 'number'), BUYABLE.map((i) => [i.id, i.buy]), 'prices equal the item list');
  eq(a.filter(([, p]) => typeof p !== 'number').map(([id]) => id), ITEMS.filter((i) => i.buy === null).map((i) => i.id), 'only valuables are not for sale');
});

test('fairness: the Prep screen buys at the same prices as the town Shop', () => {
  const spent = (version) => {
    state.seed = 'prep-prices'; setVersion(version); startRun();
    const wanted = BUYABLE.slice(0, 10).map((i) => ({ id: i.id, qty: 1 }));
    const r = prep.applyPreset({ ...state.inventory, storage: {}, wallet: 10000 }, wanted);
    return [r.summary.spent, r.summary.bought.map((b) => [b.id, b.price])];
  };
  eq(spent('a'), spent('b'));
  eq(spent('a')[0], BUYABLE.reduce((sum, i) => sum + i.buy, 0), 'total equals the sum of shop prices');
});

test('fairness: both versions start from the same state', () => {
  const start = (version) => { state.seed = 'start'; setVersion(version); startRun(); return JSON.stringify([state.inventory, state.presets, state.lastRun, state.job]); };
  eq(start('a'), start('b'));
});

test('fairness: the same inputs play out identically in A and B (same combat, same hunger, same result)', () => {
  const play = (version) => {
    state.seed = 'same-play'; setVersion(version); startRun();
    const run = createRun({ rng: runRng(state.rng, 1), inventory: inventory({ toolbox: ['apple', 'berry'], wallet: 300 }), job: null });
    const script = ['right', 'right', 'down', 'wait', 'strike', 'left', 'up', 'wave', 'down', 'down', 'right', 'right', 'right', 'up', 'strike', 'wait'];
    for (const s of script) act(run, ['strike', 'wave', 'wait'].includes(s) ? { type: s } : { type: 'move', dir: s });
    return JSON.stringify([run.player, run.turn, run.log, run.enemies, run.items, run.inventory]);
  };
  eq(play('a'), play('b'));
});

test('fairness (source check): nothing that builds a dungeon, enemies, drops or prices looks at the game version', async () => {
  const strip = (code) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
  const offenders = [];
  for (const dir of ['systems', 'data']) {
    for (const file of await listProjectFiles(dir)) {
      if (!file.endsWith('.js')) continue;
      if (['systems/telemetry.js', 'systems/playtest.js', 'data/strings.js'].includes(`${dir}/${file}`)) continue; // they only record/translate it
      if (/\bversion\b/i.test(strip(await readProjectFile(`${dir}/${file}`)))) offenders.push(`${dir}/${file}`);
    }
  }
  eq(offenders, [], 'these files mention the version');
  const scene = strip(await readProjectFile('scenes/dungeon.js'));
  const call = scene.slice(scene.indexOf('createRun({'), scene.indexOf('createRun({') + 160);
  ok(call.includes('runRng(state.rng') && !/version/i.test(call), 'the Dungeon scene must seed the run only from the seed and run number');
});

// ================================================================ TELEMETRY
function parseCsv(text) { // small RFC 4180 reader: quotes, commas, CRLF
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\r') { /* skip */ }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

test('telemetry: a fake run produces a CSV row with all 18 columns', () => {
  telemetry.clearRows();
  telemetry.resetSession();

  // fake prep: some menus, an Apply, two edits
  telemetry.startPrep();
  telemetry.noteMenuOpened(); telemetry.noteMenuOpened(); telemetry.notePresetApply(); telemetry.notePresetEdit(); telemetry.notePresetEdit();
  const prepNumbers = telemetry.endPrep();

  // fake run: carry a kit, starve to death on floor 1
  const kit = ['apple', 'apple', 'ether', 'gold_nugget'];
  const run = quietRun(inventory({ toolbox: kit, wallet: 120 }));
  run.player.hp = 1; run.player.hunger = 0;
  act(run, { type: 'wait' });
  const result = applyOutcome(run).result;

  const position = telemetry.recordRun({ testerId: 'T,01 "x"', version: 'b', lang: 'ko', seed: 'abc', prep: prepNumbers, toolbox: kit, result });
  eq(telemetry.getRows().length, 1);

  const csv = telemetry.toCsv();
  ok(csv.charCodeAt(0) === 0xFEFF, 'CSV starts with a UTF-8 BOM');
  const table = parseCsv(csv.slice(1));
  eq(table.length, 2, 'a header and one row');
  eq(table[0], ['tester_id', 'version', 'lang', 'seed', 'run_index', 'prep_seconds', 'prep_inputs', 'menus_opened', 'preset_applies', 'preset_edits', 'toolbox_at_entry', 'missing_food_or_pp_at_entry', 'outcome', 'floor_reached', 'turns', 'ran_out_of', 'items_lost', 'rating'], 'header columns and order');
  const row = Object.fromEntries(table[0].map((c, i) => [c, table[1][i]]));
  eq(table[1].length, 18, 'the row has all 18 values');
  for (const col of table[0]) if (col !== 'rating') ok(row[col] !== '' && row[col] !== undefined && row[col] !== 'undefined' && row[col] !== 'null', `column ${col} is empty`);
  eq([row.tester_id, row.version, row.lang, row.seed, row.run_index], ['T,01 "x"', 'b', 'ko', 'abc', '1'], 'quotes and commas survive');
  ok(/^\d+(\.\d)?$/.test(row.prep_seconds), 'prep_seconds is a number');
  eq([row.prep_inputs, row.menus_opened, row.preset_applies, row.preset_edits], ['0', '2', '1', '2'], 'prep counters');
  eq(row.toolbox_at_entry, 'apple|apple|ether|gold_nugget');
  eq(row.missing_food_or_pp_at_entry, 'false', 'it had food and an Ether');
  eq([row.outcome, row.floor_reached, row.turns, row.ran_out_of, row.items_lost], ['defeated', '1', '1', 'food', '4']);
  eq(row.rating, '', 'rating is empty until the player answers');

  ok(telemetry.setRating(position, 4), 'the rating can be saved');
  eq(parseCsv(telemetry.toCsv().slice(1))[1][17], '4', 'rating appears in the CSV');
  telemetry.clearRows();
  eq(telemetry.getRows().length, 0, 'Clear data empties the rows');
});

test('telemetry: missing food/PP flag, run_index and CSV of an empty log', () => {
  telemetry.clearRows(); telemetry.resetSession();
  const result = { outcome: 'cleared', floor: 3, turns: 200, ranOutOf: 'none', itemsLost: 0 };
  const none = { seconds: 12.3, inputs: 40, menus: 3, applies: 0, edits: 0 };
  telemetry.recordRun({ testerId: 'T02', version: 'a', lang: 'en', seed: 's', prep: none, toolbox: [], result });
  telemetry.recordRun({ testerId: 'T02', version: 'a', lang: 'en', seed: 's', prep: none, toolbox: ['apple', 'elixir'], result });
  const rows = telemetry.getRows();
  eq([rows[0].run_index, rows[1].run_index], [1, 2]);
  eq([rows[0].missing_food_or_pp_at_entry, rows[1].missing_food_or_pp_at_entry], [true, false]);
  eq(telemetry.toCsv([]), BOM + telemetry.COLUMNS.join(',') + '\r\n');
  telemetry.clearRows();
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