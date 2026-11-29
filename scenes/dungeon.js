// Dungeon scene: Canvas rendering and input only. All rules live in /systems
// (run.js turn engine, dungeon-gen.js, combat.js, ai.js, itemfx.js, inventory.js).
//
// Layout (960x640): map 40x28 tiles at 20px = 800x560, message log under it, status panel on the right.
// Keys: arrows/WASD move or turn (turning toward a wall or enemy is free), 1/J Strike, 2/K Wave,
// Space wait, Esc Toolbox. Moving into an enemy never attacks (there is no free attack).

import { h } from '../ui/dom.js';
import { t } from '../core/i18n.js';
import { input } from '../core/input.js';
import { state, noteRunFinished } from '../core/state.js';
import { MOVES, MOVE_IDS } from '../data/moves.js';
import { ENEMY_BY_ID } from '../data/enemies.js';
import { ITEM_BY_ID } from '../data/items.js';
import { JOB_BY_ID } from '../data/jobs.js';
import { DIRS, FLOOR } from '../systems/grid.js';
import { createRun, act, applyOutcome, runRng } from '../systems/run.js';
import * as inv from '../systems/inventory.js';
import * as telemetry from '../systems/telemetry.js';
import { openToolboxMenu } from '../ui/toolbox-menu.js';
import { sfx } from '../core/audio.js';
import { CATEGORY_STYLE } from '../data/categories.js';
import { BALANCE } from '../data/balance.js';
import { setControls } from '../ui/controls.js';
import { showTip } from '../ui/tips.js';
import { flash, reducedMotion } from '../ui/feedback.js';

const T = 20;                       // tile size in px
const LOG_LINES = 4;
const PP_KEYS = { strike: '1/J', wave: '2/K' }; // shown next to each move's PP

const COLORS = {
  floorSeen: '#1f2431', floorVisible: '#2b3245', wall: '#3a4254',
  player: '#ffb454', stairs: '#8a6ac0', target: '#f2d36b'
};

function bar(labelKey, cls) {
  const value = h('span', { class: 'mono' });
  const fill = h('div', { class: 'fill ' + cls });
  return { row: h('div', { class: 'bar-row' }, h('div', { class: 'top' }, h('span', { i18n: labelKey }), value), h('div', { class: 'bar' }, fill)), value, fill };
}

// Item icon by category: the same colour and shape as in every menu (data/categories.js).
function drawItem(g, category, cx, cy) {
  const style = CATEGORY_STYLE[category];
  g.fillStyle = style.color;
  g.beginPath();
  if (style.shape === 'circle') g.arc(cx, cy, 4, 0, Math.PI * 2);
  else if (style.shape === 'plus') { g.rect(cx - 1.5, cy - 4.5, 3, 9); g.rect(cx - 4.5, cy - 1.5, 9, 3); }
  else if (style.shape === 'diamond') { g.moveTo(cx, cy - 5); g.lineTo(cx + 4, cy); g.lineTo(cx, cy + 5); g.lineTo(cx - 4, cy); g.closePath(); }
  else if (style.shape === 'square') g.rect(cx - 3, cy - 3, 6, 6);
  else if (style.shape === 'triangle') { g.moveTo(cx, cy - 4); g.lineTo(cx + 4, cy + 3); g.lineTo(cx - 4, cy + 3); g.closePath(); }
  else { // hexagon
    for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i; g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * 4.5, cy + Math.sin(a) * 4.5); }
    g.closePath();
  }
  g.fill();
}

function drawEnemy(g, e) {
  const def = ENEMY_BY_ID[e.type];
  const cx = e.x * T + T / 2, cy = e.y * T + T / 2;
  g.globalAlpha = e.sleep > 0 ? 0.45 : 1;
  g.fillStyle = def.color;
  g.beginPath();
  if (def.shape === 'square') g.rect(cx - 6, cy - 6, 12, 12);
  else if (def.shape === 'triangle') { g.moveTo(cx, cy - 8); g.lineTo(cx + 8, cy + 6); g.lineTo(cx - 8, cy + 6); g.closePath(); }
  else g.rect(cx - 9, cy - 9, 18, 18);
  g.fill();
  if (def.shape === 'bigsquare') { g.strokeStyle = '#2b1a40'; g.lineWidth = 2; g.strokeRect(cx - 8, cy - 8, 16, 16); }
  g.globalAlpha = 1;
  if (e.hp < e.maxHp) {
    g.fillStyle = '#000'; g.fillRect(cx - 8, e.y * T, 16, 3);
    g.fillStyle = '#7bd88f'; g.fillRect(cx - 8, e.y * T, 16 * (e.hp / e.maxHp), 3);
  }
}

export const dungeonScene = {
  enter(ctx) {
    const job = state.job ? JOB_BY_ID[state.job] : null;
    // Telemetry: entering the dungeon stops the prep clock. Each run gets its own dungeon
    // (seed + run number), so run 4 is not a replay of run 1.
    this.prep = telemetry.endPrep();
    this.entryToolbox = state.inventory.toolbox.slice();
    const run = createRun({ rng: runRng(state.rng, telemetry.peekRunIndex()), inventory: state.inventory, job });
    this.run = run;
    this.finished = false;

    // ---- DOM: status panel (right) and message log (below the map) ----
    const hp = bar('dungeon.hp', 'hp');
    const hunger = bar('dungeon.hunger', 'hunger');
    const ppEls = Object.fromEntries(MOVE_IDS.map((m) => [m, h('div', { class: 'pp' })]));
    const floorEl = h('div', { class: 'floorline' });
    const toolboxEl = h('div', {});
    const targetEl = h('div', { class: 'note' });
    const logEl = h('div', { class: 'dlog' });
    ctx.overlay.append(
      h('div', { class: 'dpanel' },
        h('h2', { i18n: 'dungeon.title' }),
        floorEl, hp.row, hunger.row,
        h('div', { class: 'pps' }, ...MOVE_IDS.map((m) => ppEls[m])),
        toolboxEl, targetEl),
      logEl);
    this.shakeUntil = 0;   // screen shake end time (ms)
    this.fullUntil = 0;    // "Toolbox full" flash end time (ms)

    const logText = (e) => {
      const params = {};
      for (const [k, v] of Object.entries(e.params)) {
        if (k.endsWith('Key')) params[k.slice(0, -3)] = t(v); else params[k] = v;
      }
      return t(e.key, params);
    };

    const refresh = () => {
      const p = run.player;
      floorEl.textContent = t('dungeon.floor', { n: run.floor, max: run.cfg.floors });
      hp.value.textContent = `${p.hp}/${p.maxHp}`;
      hp.fill.style.width = (100 * p.hp / p.maxHp) + '%';
      hunger.value.textContent = `${p.hunger}/${p.maxHunger}`;
      hunger.fill.style.width = (100 * p.hunger / p.maxHunger) + '%';
      MOVE_IDS.forEach((m) => {
        ppEls[m].textContent = t('dungeon.ppLine', { keys: PP_KEYS[m], move: t('move.' + m), cur: p.pp[m], max: MOVES[m].maxPP });
        ppEls[m].classList.toggle('empty', p.pp[m] === 0);
      });
      const i = run.inventory;
      toolboxEl.textContent = t('dungeon.toolbox', { used: i.toolbox.length - inv.freeSlots(i), total: i.toolbox.length });
      toolboxEl.classList.toggle('full', inv.isFull(i));
      const st = run.targetTaken ? 'dungeon.targetHave' : (run.floor === run.cfg.targetFloor ? 'dungeon.targetFind' : 'dungeon.targetNone');
      targetEl.textContent = t('dungeon.target', { state: t(st) });
      logEl.replaceChildren(...run.log.slice(-LOG_LINES).map((e) => h('div', {}, logText(e))));
    };

    const finish = () => {
      this.finished = true;
      const out = applyOutcome(run);
      state.inventory = out.inventory;
      if (out.result.outcome === 'cleared' && run.job) state.job = null;
      state.lastResult = out.result;
      state.lastRowIndex = telemetry.recordRun({
        testerId: state.testerId, version: state.version, lang: state.lang, seed: state.seed,
        prep: this.prep, toolbox: this.entryToolbox, result: out.result
      });
      noteRunFinished();
      console.info('[PackDelve] run end', out.result);
      ctx.scenes.go('results');
    };

    // Engine events -> sound, screen shake and flashes (no randomness: the shake is a sine wave).
    const feedback = (events) => {
      for (const ev of events) {
        sfx(ev);
        if (ev === 'damage' || ev === 'blast') this.shakeUntil = performance.now() + BALANCE.feedback.shakeMs;
        if (ev === 'damage') flash(hp.row);
        if (ev === 'full') { this.fullUntil = performance.now() + BALANCE.feedback.fullFlashMs; flash(toolboxEl); }
      }
    };

    const perform = (a) => {
      const r = act(run, a);
      feedback(run.events.splice(0));
      refresh();
      if (run.outcome) finish();
      return r;
    };

    const handler = (action) => {
      if (DIRS[action]) perform({ type: 'move', dir: action });
      else if (action === 'move1') perform({ type: 'strike' });
      else if (action === 'move2') perform({ type: 'wave' });
      else if (action === 'wait') perform({ type: 'wait' });
      else if (action === 'cancel') {
        openToolboxMenu(ctx, run, {
          perform,
          onClose: () => { if (this.finished) return; input.setHandler(handler); refresh(); }
        });
      }
    };

    input.setHandler(handler);
    refresh();
    setControls('dungeon.controls', { panel: true });
    showTip(ctx, 'dungeon');
  },

  render(g) {
    const run = this.run;
    if (!run) return;
    const now = performance.now();
    const fb = BALANCE.feedback;
    let ox = 0, oy = 0;
    if (now < this.shakeUntil && !reducedMotion()) {
      const k = (this.shakeUntil - now) / fb.shakeMs;      // 1 -> 0
      ox = Math.sin(now * 0.09) * fb.shakePx * k;
      oy = Math.cos(now * 0.11) * fb.shakePx * k;
    }
    g.save();
    g.translate(ox, oy);
    this.drawMap(g);
    g.restore();

    // flashing "Toolbox full" above the player
    if (now < this.fullUntil) {
      const p = run.player;
      const on = Math.floor(now / 140) % 2 === 0;
      const label = t('log.toolboxFull');
      g.font = 'bold 15px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const w = g.measureText(label).width + 16;
      const x = Math.min(Math.max(p.x * T + T / 2, w / 2 + 2), 800 - w / 2 - 2);
      const y = Math.max(p.y * T - 14, 14);
      g.fillStyle = on ? '#c0392b' : '#000';
      g.fillRect(x - w / 2, y - 11, w, 22);
      g.fillStyle = on ? '#fff' : '#ff6e5a';
      g.fillText(label, x, y);
    }
  },

  drawMap(g) {
    const run = this.run;
    const { map, player: p, seen, visible } = run;
    const at = (x, y) => y * map.w + x;
    const near = (x, y) => {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < map.w && ny < map.h && map.tiles[at(nx, ny)] === FLOOR) return true;
      }
      return false;
    };

    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        const i = at(x, y);
        if (!seen[i]) continue;
        if (map.tiles[i] === FLOOR) g.fillStyle = visible[i] ? COLORS.floorVisible : COLORS.floorSeen;
        else if (near(x, y)) g.fillStyle = COLORS.wall;
        else continue;
        g.fillRect(x * T, y * T, T, T);
      }
    }

    // stairs
    const s = map.stairs;
    if (seen[at(s.x, s.y)]) {
      g.fillStyle = COLORS.stairs; g.fillRect(s.x * T + 2, s.y * T + 2, T - 4, T - 4);
      g.fillStyle = '#1a1030'; g.beginPath();
      g.moveTo(s.x * T + 5, s.y * T + 6); g.lineTo(s.x * T + 15, s.y * T + 6); g.lineTo(s.x * T + 10, s.y * T + 15); g.closePath(); g.fill();
    }
    // target (ring)
    if (run.target && seen[at(run.target.x, run.target.y)]) {
      g.strokeStyle = COLORS.target; g.lineWidth = 3;
      g.beginPath(); g.arc(run.target.x * T + T / 2, run.target.y * T + T / 2, 7, 0, Math.PI * 2); g.stroke();
    }
    // items
    for (const it of run.items) if (seen[at(it.x, it.y)]) drawItem(g, ITEM_BY_ID[it.id].category, it.x * T + T / 2, it.y * T + T / 2);
    // enemies (only where you can currently see)
    for (const e of run.enemies) if (visible[at(e.x, e.y)]) drawEnemy(g, e);
    // player
    const cx = p.x * T + T / 2, cy = p.y * T + T / 2;
    g.fillStyle = COLORS.player;
    g.beginPath(); g.arc(cx, cy, 7, 0, Math.PI * 2); g.fill();
    const [fx, fy] = DIRS[p.facing];
    g.fillStyle = '#5a3a00';
    g.beginPath(); g.arc(cx + fx * 4, cy + fy * 4, 2.2, 0, Math.PI * 2); g.fill();
  }
};
