// Dungeon scene: Canvas rendering and input only. All rules live in /systems
// (run.js turn engine, dungeon-gen.js, combat.js, ai.js, itemfx.js, inventory.js).
//
// Layout (960x640): map 40x28 tiles at 20px = 800x560, message log under it, status panel on the right.
// Keys: arrows/WASD move or turn (turning toward a wall or enemy is free), Shift+arrows turn in place,
// 1-4 use a move at once, Q choose a move first (arrows, Enter; Backspace/X cancels), C swap
// companion, Space wait, I or Tab Satchel, Esc options. Moving into an enemy never attacks (no free attack).
// Entering marks the save "run in progress"; "Save and quit" writes a suspend save.

import { h } from '../ui/dom.js';
import { t } from '../core/i18n.js';
import { input } from '../core/input.js';
import { state } from '../core/state.js';
import { Rng } from '../core/rng.js';
import { persist } from '../ui/persist.js';
import { serializeRun } from '../systems/suspend.js';
import { teamPanel } from '../ui/team-panel.js';
import { openSwapMenu } from '../ui/swap-menu.js';
import { memberLabel } from '../ui/member-label.js';
import { drawSprite } from '../ui/sprite.js';
import { partyFromRoster, lead, swapChoices } from '../systems/team.js';
import { recordJobSuccess } from '../systems/roster.js';
import { SPECIES_BY_ID } from '../data/species.js';
import { moveHud } from '../ui/move-hud.js';
import { previewTiles, enemyAt } from '../systems/combat.js';
import { ITEM_BY_ID } from '../data/items.js';
import { JOB_BY_ID } from '../data/jobs.js';
import { DIRS, FLOOR } from '../systems/grid.js';
import { createRun, act, applyOutcome, runRng } from '../systems/run.js';
import { MOVES } from '../data/moves.js';
import * as inv from '../systems/inventory.js';
import { openSatchelMenu } from '../ui/satchel-menu.js';
import { sfx } from '../core/audio.js';
import { CATEGORY_STYLE } from '../data/categories.js';
import { BALANCE } from '../data/balance.js';
import { setControls } from '../ui/controls.js';
import { showTip } from '../ui/tips.js';
import { flash, reducedMotion } from '../ui/feedback.js';

const T = 20;                       // tile size in px
const LOG_LINES = 3;

const COLORS = {
  floorSeen: '#1f2431', floorVisible: '#2b3245', wall: '#3a4254',
  light: 'rgba(255, 198, 92, 0.18)', range: 'rgba(110, 190, 255, 0.28)', rangeHit: 'rgba(255, 92, 70, 0.55)', facing: '#ffc65c', stairs: '#8a6ac0', target: '#f2d36b'
};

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

// A wild monster: its species' placeholder shape and colour (pixel art comes later).
function drawEnemy(g, e) {
  const { mark } = SPECIES_BY_ID[e.type];
  const cx = e.x * T + T / 2, cy = e.y * T + T / 2;
  g.globalAlpha = e.sleep > 0 ? 0.45 : 1;
  g.fillStyle = mark.color;
  g.strokeStyle = '#14111f';
  g.lineWidth = 1.5;
  g.beginPath();
  if (mark.shape === 'circle') g.arc(cx, cy, 7, 0, Math.PI * 2);
  else if (mark.shape === 'wings') { g.moveTo(cx, cy); g.lineTo(cx - 9, cy - 7); g.lineTo(cx - 9, cy + 7); g.closePath(); g.moveTo(cx, cy); g.lineTo(cx + 9, cy - 7); g.lineTo(cx + 9, cy + 7); g.closePath(); }
  else if (mark.shape === 'bar') g.rect(cx - 9, cy - 4, 18, 8);
  else if (mark.shape === 'blot') { for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i, r = i % 2 ? 5 : 9; g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); }
  else if (mark.shape === 'square') g.rect(cx - 7, cy - 7, 14, 14);
  else { g.moveTo(cx, cy - 8); g.lineTo(cx + 8, cy + 6); g.lineTo(cx - 8, cy + 6); g.closePath(); }
  g.fill();
  g.stroke();
  g.globalAlpha = 1;
  if (e.hp < e.maxHp) {
    g.fillStyle = '#000'; g.fillRect(cx - 8, e.y * T, 16, 3);
    g.fillStyle = '#7bd88f'; g.fillRect(cx - 8, e.y * T, 16 * (e.hp / e.maxHp), 3);
  }
}
export const dungeonScene = {
  pause() {
    return {
      inDungeon: true,
      // suspend save: the exact run; it is used up when loaded
      saveAndQuit: () => persist({ runInProgress: true, inventory: this.run.inventory, suspend: serializeRun(this.run) }),
      relocalize: () => this.ctx.scenes.go('dungeon', { run: this.run })
    };
  },

  enter(ctx, params) {
    this.ctx = ctx;
    let run = params && params.run;
    if (!run) {
      // a new entry: its own layout (seed + entry number), and the save is marked "run in progress"
      state.runCount++;
      const job = state.job ? JOB_BY_ID[state.job] : null;
      run = createRun({ rng: runRng(new Rng(state.seed), state.runCount), inventory: state.inventory, party: partyFromRoster(state.roster), job });
      persist({ runInProgress: true });
    }
    this.run = run;
    this.finished = false;
    this.selected = null;     // move slot highlighted while choosing (Q)
    this.rangeFlash = null;   // { tiles, hits, until } shown briefly after a quick use

    // ---- DOM: status panel (right) and message log (below the map) ----
    const team = teamPanel(run);
    const hud = moveHud(run, { onUse: (i) => { if (!this.finished && !ctx.overlay.querySelector('.menu-panel')) useSlot(i); } });
    const floorEl = h('div', { class: 'floorline' });
    const satchelEl = h('div', {});
    const targetEl = h('div', { class: 'note' });
    const logEl = h('div', { class: 'dlog' });
    ctx.overlay.append(
      h('div', { class: 'dpanel' },
        h('h2', { i18n: 'dungeon.title' }),
        floorEl, team.el,
        satchelEl, targetEl),
      hud.el, logEl);
    this.shakeUntil = 0;   // screen shake end time (ms)
    this.fullUntil = 0;    // "Satchel full" flash end time (ms)

    const logText = (e) => {
      const params = {};
      for (const [k, v] of Object.entries(e.params)) {
        if (k === 'who') params.who = memberLabel(v);
        else if (k.endsWith('Key')) params[k.slice(0, -3)] = t(v); else params[k] = v;
      }
      return t(e.key, params);
    };

    const refresh = () => {
      floorEl.textContent = t('dungeon.floor', { n: run.floor, max: run.cfg.floors });
      team.update();
      hud.update(this.selected);
      const i = run.inventory;
      satchelEl.textContent = t('dungeon.satchel', { used: i.satchel.length - inv.freeSlots(i), total: i.satchel.length });
      satchelEl.classList.toggle('full', inv.isFull(i));
      const st = run.targetTaken ? 'dungeon.targetHave' : (run.floor === run.cfg.targetFloor ? 'dungeon.targetFind' : 'dungeon.targetNone');
      targetEl.textContent = t('dungeon.target', { state: t(st) });
      logEl.replaceChildren(...run.log.slice(-LOG_LINES).map((e) => h('div', {}, logText(e))));
    };

    const finish = () => {
      this.finished = true;
      const out = applyOutcome(run);
      state.inventory = out.inventory;
      let joined = null;
      if (out.result.outcome === 'cleared' && run.job) {
        state.job = null;
        const r = recordJobSuccess(state.roster);   // after the 1st and 2nd job another starter joins
        state.roster = r.roster;
        joined = r.joined;
      }
      state.lastResult = { ...out.result, hadJob: !!run.job, joined };
      persist();   // the run is over: clears "run in progress" before Results is shown
      ctx.scenes.go('results');
    };

    // Engine events -> sound, screen shake and flashes (no randomness: the shake is a sine wave).
    const feedback = (events) => {
      for (const ev of events) {
        sfx(ev);
        if (ev === 'damage' || ev === 'blast') this.shakeUntil = performance.now() + BALANCE.feedback.shakeMs;
        if (ev === 'damage') flash(team.activeEl());
        if (ev === 'full') { this.fullUntil = performance.now() + BALANCE.feedback.fullFlashMs; flash(satchelEl); }
      }
    };

    const perform = (a) => {
      const r = act(run, a);
      feedback(run.events.splice(0));
      refresh();
      if (run.outcome) finish();
      return r;
    };

    // ---- using and choosing moves ----
    const choose = (index) => {
      this.selected = index;
      setControls(index === null ? 'dungeon.controls' : 'dungeon.controls.moves', { panel: true });
      refresh();
    };

    // Use move slot i at once, with a short flash of the tiles it covers.
    const useSlot = (i) => {
      const id = lead(run).moves[i];
      if (!id) return;
      if (this.selected !== null) choose(null);
      const range = lead(run).focus[id] > 0 ? tilesOf(id) : null;
      const r = perform({ type: 'skill', index: i });
      if (r.ok && range) this.rangeFlash = { ...range, until: performance.now() + BALANCE.moveRules.previewFlashMs };
    };

    const tilesOf = (id) => {
      const tiles = MOVES[id].category === 'status' ? [{ x: run.player.x, y: run.player.y }] : previewTiles(run, id);
      return { tiles, hits: tiles.filter((tile) => enemyAt(run, tile.x, tile.y)) };
    };
    this.tilesOf = tilesOf;

    const handler = (action, event) => {
      const slot = /^move([1-4])$/.exec(action);
      if (slot) { useSlot(Number(slot[1]) - 1); return; }
      // Shift + arrows: turn in place, free; a shown range follows
      if (DIRS[action] && event && event.shiftKey) { perform({ type: 'face', dir: action }); return; }

      if (this.selected !== null) {   // choosing: arrows move the highlight, not the companion
        const n = lead(run).moves.length;
        if (action === 'left' || action === 'up') { sfx('tick'); choose((this.selected + n - 1) % n); }
        else if (action === 'right' || action === 'down') { sfx('tick'); choose((this.selected + 1) % n); }
        else if (action === 'confirm') useSlot(this.selected);
        else if (action === 'cancel' || action === 'movepanel') { sfx('cancel'); choose(null); }
        return;
      }

      if (DIRS[action]) perform({ type: 'move', dir: action });
      else if (action === 'movepanel') { sfx('confirm'); choose(0); }
      else if (action === 'wait') perform({ type: 'wait' });
      else if (action === 'swap') {
        const choices = swapChoices(run);
        if (choices.length < 2) perform({ type: 'swap', to: choices.length ? choices[0] : -1 });
        else openSwapMenu(ctx, run, choices, { perform, onClose: () => { input.setHandler(handler); refresh(); } });
      } else if (action === 'satchel') {
        openSatchelMenu(ctx, run, {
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

    // flashing "Satchel full" above the player
    if (now < this.fullUntil) {
      const p = run.player;
      const on = Math.floor(now / 140) % 2 === 0;
      const label = t('log.satchelFull');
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

    // range of the highlighted move (follows your facing), or the flash after a quick use
    let range = null;
    if (this.selected !== null && !this.finished) range = this.tilesOf(lead(run).moves[this.selected]);
    else if (this.rangeFlash && performance.now() < this.rangeFlash.until) range = this.rangeFlash;
    if (range) {
      for (const tile of range.tiles) {
        if (!seen[at(tile.x, tile.y)]) continue;
        const hit = visible[at(tile.x, tile.y)] && range.hits.some((e) => e.x === tile.x && e.y === tile.y);
        g.fillStyle = hit ? COLORS.rangeHit : COLORS.range;
        g.fillRect(tile.x * T, tile.y * T, T, T);
        // an outline as well, so a tile with a monster is not told apart by colour alone
        g.strokeStyle = hit ? '#fff' : 'rgba(150, 210, 255, 0.55)';
        g.lineWidth = hit ? 2 : 1;
        g.strokeRect(tile.x * T + 1, tile.y * T + 1, T - 2, T - 2);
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
    // the companion on the field, standing in the lantern's light
    const cx = p.x * T + T / 2, cy = p.y * T + T / 2;
    g.fillStyle = COLORS.light;
    g.beginPath(); g.arc(cx, cy, T * 0.9, 0, Math.PI * 2); g.fill();
    // 24px sprite at 1x, centred on the 20px tile; it looks left or right with you
    drawSprite(g, lead(run).species, cx - 12, cy - 14, 1, p.facing === 'left');
    const [fx, fy] = DIRS[p.facing];
    g.fillStyle = COLORS.facing;
    g.beginPath();
    g.moveTo(cx + fx * 17, cy + fy * 17);
    g.lineTo(cx + fx * 12 - fy * 4, cy + fy * 12 - fx * 4);
    g.lineTo(cx + fx * 12 + fy * 4, cy + fy * 12 + fx * 4);
    g.closePath(); g.fill();
  }
};
