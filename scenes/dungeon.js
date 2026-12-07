// Dungeon scene: Canvas rendering and input only. All rules live in /systems
// (run.js turn engine, dungeon-gen.js, combat.js, ai.js, itemfx.js, inventory.js).
//
// Layout (960x640): the map fills the screen (48px tiles, the camera follows you and keeps you clear of
// the panels). Over it float the team (top left), the place and floor (top), the minimap, Satchel and
// protections (right), and the messages and move bar (bottom). Amounts are shown as pictures.
// Keys: arrows/WASD move or turn (turning toward a wall or enemy is free), Shift+arrows turn in place,
// 1-4 use a move at once, Q choose a move first (arrows, Enter; Backspace/X cancels), C swap
// companion, Space wait, I or Tab Satchel, Esc options. Moving into an enemy never attacks (no free attack).
// Entering marks the save "run in progress"; "Save and quit" writes a suspend save.

import { h } from '../ui/dom.js';
import { t } from '../core/i18n.js';
import { input } from '../core/input.js';
import { state, acceptedJob } from '../core/state.js';
import { Rng } from '../core/rng.js';
import { persist } from '../ui/persist.js';
import { serializeRun } from '../systems/suspend.js';
import { teamPanel } from '../ui/team-panel.js';
import { openSwapMenu } from '../ui/swap-menu.js';
import { memberLabel } from '../ui/member-label.js';
import { drawSprite, frameAt } from '../ui/sprite.js';
import { createMotion } from '../ui/motion.js';
import { partyFromRoster, lead, swapChoices } from '../systems/team.js';
import { recordJobSuccess } from '../systems/roster.js';
import { openRecruitMenu } from '../ui/recruit-menu.js';
import { openStairsMenu } from '../ui/stairs-menu.js';
import { addRecruit, recruitableSpecies, applyRunGrowth, memberById } from '../systems/roster.js';
import { statsFor, skillPointsFor, choicesLeft, levelProgress } from '../systems/growth.js';
import { resolveJob } from '../systems/jobs.js';
import { completeAct, rollVisitors, ACTS } from '../systems/story.js';
import { DUNGEON_BY_ID } from '../data/dungeons.js';
import { BESTIARY_IDS } from '../data/species.js';
import { drawTile, drawRock, drawStairs, TS } from '../ui/tileset.js';
import { createPixelLayer, snap } from '../ui/pixel-layer.js';
import { createLighting } from '../ui/lighting.js';
import { drawFireflies, drawMist } from '../ui/ambience.js';
import { inDarkRoom } from '../systems/fear.js';
import { moveHud } from '../ui/move-hud.js';
import { previewTiles, targetAt } from '../systems/combat.js';
import { troubles, stageLevel } from '../systems/mind.js';
import { cameraFor } from '../ui/camera.js';
import { drawMinimap } from '../ui/minimap.js';
import { glitchEpisode, fogDisplay, drawFogEdges } from '../ui/mind-fog.js';
import { createEffects, snapshotRun, changesSince, drawEdges } from '../ui/effects.js';
import { icon, itemIcon, drawItemArt, drawArt } from '../ui/icon.js';
import { dots, timer } from '../ui/meters.js';
import { ICONS } from '../data/icons.js';
import { DIRS, FLOOR } from '../systems/grid.js';
import { createRun, act, applyOutcome, runRng, exploredShare } from '../systems/run.js';
import { MOVES } from '../data/moves.js';
import * as inv from '../systems/inventory.js';
import { openSatchelMenu } from '../ui/satchel-menu.js';
import { sfx } from '../core/audio.js';
import { BALANCE } from '../data/balance.js';
import { setControls } from '../ui/controls.js';
import { showTip } from '../ui/tips.js';
import { flash, reducedMotion } from '../ui/feedback.js';

const T = 48;                       // tile size in px (16 art pixels at x3)
const U = T / 20;                   // small signs are designed on a 20px tile
const VIEW_W = 960, VIEW_H = 640;
const HUD = BALANCE.visual.hud;
const LOG_LINES = 3;

const COLORS = {
  remembered: 'rgba(4, 4, 10, 0.55)', dark: 'rgba(0, 0, 8, 0.42)',
  range: 'rgba(110, 190, 255, 0.28)', rangeHit: 'rgba(255, 92, 70, 0.55)', facing: '#ffc65c', target: '#f2d36b'
};

// Runs `draw` in a 20px-tile coordinate system centred on the tile.
function onTile(g, x, y, draw) {
  g.save();
  g.translate(x * T + T / 2, y * T + T / 2);
  g.scale(U, U);
  draw();
  g.restore();
}

// The world is drawn small and shown x3 (ui/pixel-layer.js); light falls on it from a light map.
const layer = createPixelLayer(VIEW_W, VIEW_H);
const lighting = createLighting(VIEW_W, VIEW_H);
// how bright the dark is in each place, away from any light
const AMBIENT = { brick: 'rgb(56, 66, 96)', plank: 'rgb(72, 58, 62)', tent: 'rgb(68, 52, 80)' };
const LANTERN = { radius: T * 7, colour: '255, 210, 150', strength: 1 };

// A character on a tile in the pixel layer: 20px pictures stand 2px left of and 4px above their tile.
const standOn = (g, id, x, y, flip, frame) => drawSprite(g, id, x * TS - 2, y * TS - 4, 1, flip, frame);

// A wild monster (or an illusion of one: they are drawn exactly alike). It looks toward you.
function drawEnemy(g, e, player, now, walking) {
  g.globalAlpha = e.sleep > 0 ? 0.45 : 1;
  const frame = e.sleep > 0 ? undefined : frameAt(now, { walking, phase: Number(String(e.id).replace(/\D/g, '')) });
  standOn(g, e.type, e.x, e.y, player.x < e.x, frame);
  g.globalAlpha = 1;
}
// Illusions (low Sanity) shimmer like a heat haze: the picture is drawn into a scratch canvas and copied back
// one row at a time, each row nudged sideways by a slow wave (D-133).
let hazeCanvas = null;
function haze(g, now, x, y, draw) {
  if (!hazeCanvas) { hazeCanvas = document.createElement('canvas'); hazeCanvas.width = hazeCanvas.height = 32; }
  const h = hazeCanvas.getContext('2d');
  h.clearRect(0, 0, 32, 32);
  h.save(); h.translate(6, 8); draw(h); h.restore();
  const t = reducedMotion() ? 0 : now / 140;
  for (let row = 0; row < 32; row++) {
    const dx = Math.round(Math.sin(t + row * 0.55) * 1.4);
    g.drawImage(hazeCanvas, 0, row, 32, 1, x - 6 + dx, y - 8 + row, 32, 1);
  }
}

// An item on the ground: a shadow, a dark outline, a slow bob and now and then a twinkle, so it never
// looks like part of the floor. (x, y): its tile's top-left in art pixels.
function drawLoot(g, id, x, y, now, seed) {
  const still = reducedMotion();
  const bob = still ? 0 : Math.round(Math.sin(now / 320 + seed));
  const cx = x + TS / 2, cy = y + TS / 2 - 1 + bob;
  g.fillStyle = 'rgba(0, 0, 0, 0.4)'; g.fillRect(x + 4, y + 13, 8, 2);
  g.save(); g.filter = 'brightness(0)';
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) drawItemArt(g, id, cx + dx, cy + dy, 1);
  g.restore();
  drawItemArt(g, id, cx, cy, 1);
  const tw = still ? 5 : Math.floor(now / 160 + seed * 7) % 14;
  if (tw < 2) {
    g.fillStyle = '#fffbe0';
    g.fillRect(x + 12, y + 3 + bob, 1, 1);
    if (tw === 0) { g.fillRect(x + 11, y + 3 + bob, 3, 1); g.fillRect(x + 12, y + 2 + bob, 1, 3); }
  }
}

// Its health and state signs, drawn at full size over the lit picture.
function drawEnemyMarks(g, e) {
  if (e.hp < e.maxHp) {
    g.fillStyle = '#000'; g.fillRect(e.x * T + 4, e.y * T - 11, T - 8, 5);
    g.fillStyle = '#7bd88f'; g.fillRect(e.x * T + 5, e.y * T - 10, (T - 10) * (e.hp / e.maxHp), 3);
  }
  // signs for its state: asleep or stunned, weakened
  if (e.sleep > 0) drawArt(g, ICONS.moon, e.x * T + T - 8, e.y * T + 6, 2);
  if (e.weak) drawArt(g, ICONS.down, e.x * T + 8, e.y * T + 6, 2);
  if (e.bounty) drawArt(g, ICONS.star, e.x * T + T / 2, e.y * T - 18, 2);   // a bounty's marked quarry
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
      state.visitors = [];   // visitors from Farlamp leave when you set out
      run = createRun({
        rng: runRng(new Rng(state.seed), state.runCount), inventory: state.inventory, party: partyFromRoster(state.roster),
        job: acceptedJob(), dungeon: state.destination, recruitable: recruitableSpecies(state.roster), passives: state.passives
      });
      persist({ runInProgress: true });
    }
    this.run = run;
    this.finished = false;
    this.walking = createMotion();   // who has just stepped (walk frames)
    this.selected = null;     // move slot highlighted while choosing (Q)
    this.rangeFlash = null;   // { tiles, hits, until } shown briefly after a quick use
    this.glitch = null;       // low-Sanity false reading now showing (episode number)
    this.fogSince = null;

    // ---- DOM: everything floats over the map ----
    this.effects = createEffects();   // what just happened, drawn on the map
    this.insetRight = HUD.right;      // space kept clear at the right (grows when a side panel opens)
    const team = teamPanel(run);
    const hud = moveHud(run, { onUse: (i) => { if (!this.finished && !ctx.overlay.querySelector('.menu-panel')) useSlot(i); } });
    const floorEl = h('span', { class: 'floorline' });
    const targetEl = h('span', { class: 'target-sign' });
    const bagFill = h('div', { class: 'bag-fill' });
    const satchelEl = h('div', { class: 'bag-sign', role: 'img' }, bagFill, icon('bag', 4), h('kbd', {}, 'I'));
    const statusEl = h('div', { class: 'dstatus' });   // dark room and protections
    const logEl = h('div', { class: 'dlog' });
    const shown = new Map();          // log entry -> its line (so an old line keeps fading)
    ctx.overlay.append(
      h('div', { class: 'place-sign' }, h('h2', { class: 'place-name' }, t('place.' + run.dungeon)), floorEl, targetEl),
      team.el,
      h('div', { class: 'right-signs' }, satchelEl, statusEl),
      logEl, hud.el);    this.fogTargets = [team.el, hud.el];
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

    const survey = (share) => {   // a filling ring, not a countdown, so it never pulses
      const ring = timer(icon('star', 2), share, BALANCE.jobs.surveyShare, t('dungeon.goal.find'));
      ring.classList.remove('ending');
      return ring;
    };
    const refresh = () => {
      team.update();
      hud.update(this.selected);
      floorEl.replaceChildren(dots(run.floor, run.cfg.floors, t('dungeon.floor', { n: run.floor, max: run.cfg.floors })));

      // the goal: a tick once you have it, a bright star on the floor where it waits, dim before that
      const goal = run.targetTaken ? 'have' : run.floor === run.cfg.targetFloor ? 'find' : 'none';
      targetEl.className = 'target-sign goal-' + goal;
      targetEl.title = t('dungeon.goal.' + goal);
      targetEl.setAttribute('role', 'img');
      targetEl.setAttribute('aria-label', targetEl.title);
      // a survey's star fills up as you explore
      const surveying = !run.targetTaken && run.job && run.job.type === 'survey' && goal === 'find';
      targetEl.replaceChildren(surveying ? survey(exploredShare(run)) : icon(run.targetTaken ? 'check' : 'star', 2));

      const bag = run.inventory;
      const used = bag.satchel.length - inv.freeSlots(bag);
      bagFill.style.height = 100 * used / bag.satchel.length + '%';
      satchelEl.classList.toggle('full', inv.isFull(bag));
      satchelEl.setAttribute('aria-label', t('dungeon.satchel', { used, total: bag.satchel.length }));

      const w = run.wards, B = BALANCE.items;
      const steady = BALANCE.visual.endingTurns + 1;   // a full ring that does not pulse
      statusEl.replaceChildren(...[
        inDarkRoom(run) ? timer(icon('moon', 2), steady, steady, t('dungeon.dark')) : null,
        w.firefly > 0 ? timer(itemIcon('firefly_jar', 2), w.firefly, B.firefly_jar.wardTurns, t('dungeon.ward.firefly')) : null,
        w.stopples > 0 ? timer(itemIcon('wax_stopples', 2), w.stopples, B.wax_stopples.wardTurns, t('dungeon.ward.stopples')) : null,
        w.pinFloor === run.floor ? timer(itemIcon('steadfast_pin', 2), steady, steady, t('dungeon.ward.pin')) : null
      ].filter(Boolean));

      const latest = run.log.slice(-LOG_LINES);
      for (const [entry, line] of shown) if (!latest.includes(entry)) { line.remove(); shown.delete(entry); }
      for (const entry of latest) {
        if (shown.has(entry)) continue;
        const line = h('div', {}, logText(entry));
        shown.set(entry, line);
        logEl.append(line);
      }
    };
    const finish = () => {
      this.finished = true;
      const out = applyOutcome(run, new Rng(state.seed).fork('rescue-' + (run.job ? run.job.id : 0)));
      state.inventory = out.inventory;
      state.bestiary = BESTIARY_IDS.filter((id) => state.bestiary.includes(id) || run.defeated.includes(id));
      const success = out.result.outcome === 'cleared' && !!run.job;
      const failure = out.result.outcome === 'defeat' && !!run.job;

      // XP is kept whatever happened; a successful run also gives skill points
      const grown = applyRunGrowth(state.roster, run.team, success, run.cfg.floors);
      const growth = run.team.map((m) => {
        const before = memberById(state.roster, m.memberId), after = memberById(grown, m.memberId);
        const was = statsFor(before.species, before), now = statsFor(after.species, after);
        return { species: m.species, name: m.name, number: m.number, xp: m.gained, progress: levelProgress(after.xp), level: now.level, levelUp: now.level > was.level, learned: now.moves.filter((id) => !was.moves.includes(id)) };
      });
      let roster = grown, joined = null;
      if (success) {
        const r = recordJobSuccess(roster);   // after the 1st and 2nd job another starter joins
        roster = r.roster;
        joined = r.joined;
      }
      // new companions: those you accepted, and a rescued requester who chose to stay
      const newMembers = [];
      const welcome = (species, how) => {
        const r = addRecruit(roster, species);
        if (r.ok) { roster = r.roster; newMembers.push({ species, how }); }
      };
      out.result.recruits.forEach((species) => welcome(species, 'asked'));
      if (out.result.requesterJoins) welcome(run.job.requester, 'rescue');
      state.roster = roster;

      // the Plea Post: a finished or failed job is replaced, and your rank changes
      const resolved = resolveJob(state.board, state.seed, run.job, success ? 'success' : failure ? 'failure' : null);
      state.board = resolved.board;
      // a failed story job stays accepted; anything else finished or failed is gone
      if (success || (failure && !run.job.story)) state.job = null;
      const storyDone = success && !!run.job.story;
      if (storyDone) state.story = completeAct(state.story);
      // you are home: released companions may drop by
      state.visitors = rollVisitors(state.roster.departed, new Rng(state.seed).fork('visit-' + state.runCount));

      state.lastResult = {
        ...out.result, dungeon: run.dungeon, hadJob: !!run.job, job: run.job, joined, newMembers,
        lostRecruits: out.result.outcome === 'defeat' ? run.recruits.length : 0, rankChange: resolved.rankChange,
        growth, skillPoints: success ? skillPointsFor(run.cfg.floors) : 0, passiveWaiting: choicesLeft(state.board.bestRank, state.passives) > 0
      };
      persist();   // the run is over: clears "run in progress" before anything else is shown
      if (failure) ctx.scenes.go('taken', { job: run.job, next: 'results' });
      else if (storyDone && run.job.act === ACTS) ctx.scenes.go('story', { id: 'ending', next: 'results' });
      else ctx.scenes.go('results');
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
      const before = snapshotRun(run);
      const r = act(run, a);
      this.effects.add(changesSince(before, run), performance.now());
      feedback(run.events.splice(0));
      refresh();
      if (run.outcome) finish();
      // if a menu is still open, the question waits until it closes
      else if (!ctx.overlay.querySelector('.menu-panel')) maybeOffer();
      return r;
    };

    // a beaten monster is asking to join
    const maybeOffer = () => {
      if (this.finished || ctx.overlay.querySelector('.recruit-panel, .stairs-panel')) return;
      if (!run.offer && !run.askStairs) return;
      if (this.selected !== null) choose(null);
      if (run.offer) openRecruitMenu(ctx, run, { perform, onClose: () => { input.setHandler(handler); } });
      else openStairsMenu(ctx, { perform, onClose: () => { input.setHandler(handler); } });   // a recruit asks first; the stairs wait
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
      return { tiles, hits: tiles.filter((tile) => targetAt(run, tile.x, tile.y)) };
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
          onClose: () => { if (this.finished) return; input.setHandler(handler); refresh(); maybeOffer(); }
        });
      }
    };
    this.restoreTruth = refresh;
    input.setHandler(handler);
    refresh();
    setControls('dungeon.controls', { panel: true });
    showTip(ctx, 'dungeon');
    maybeOffer();   // a resumed run may still be waiting for your answer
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
    // slide the view aside while a side panel is open
    const wanted = this.ctx.overlay.querySelector('.side-shell') ? BALANCE.visual.satchelWidth : HUD.right;
    const gap = wanted - this.insetRight;
    this.insetRight = reducedMotion() || Math.abs(gap) < 1 ? wanted : this.insetRight + gap * 0.25;
    const raw = cameraFor(run.map, run.player, T, VIEW_W, VIEW_H, { ...HUD, right: this.insetRight });
    const cam = { x: snap(raw.x), y: snap(raw.y) };
    this.camera = cam;
    const place = DUNGEON_BY_ID[run.dungeon];
    const lights = this.drawWorld(layer.begin(cam.x, cam.y), now);
    layer.present(g, ox, oy);
    const p = run.player;
    lights.push({ ...LANTERN, x: p.x * T + T / 2, y: p.y * T + T / 2 });
    // the room you are in is lit all over (a dark room a little less), so you see everyone in it
    const room = run.map.rooms.find((r) => p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h);
    if (room) {
      const dim = run.dark.includes(run.map.rooms.indexOf(room));
      lights.push({ x: (room.x + room.w / 2) * T, y: (room.y + room.h / 2) * T, radius: Math.hypot(room.w, room.h) * T * 0.7, colour: '220, 210, 200', strength: dim ? 0.4 : 0.65 });
    }
    lighting(g, AMBIENT[place.tileset], lights.map((l) => ({ ...l, x: l.x - cam.x + ox, y: l.y - cam.y + oy })));
    g.save();
    g.translate(ox - cam.x, oy - cam.y);
    this.drawMarks(g);
    drawFireflies(g, run, place.tileset, now, T);
    this.effects.draw(g, now, T);
    g.restore();

    drawMist(g, VIEW_W, VIEW_H, DUNGEON_BY_ID[run.dungeon].tileset, now);
    const who = lead(run);
    const foggy = troubles(who, 'fog');
    drawEdges(g, VIEW_W, VIEW_H, { danger: who.hp > 0 && who.hp <= who.maxHp * BALANCE.visual.lowShare, unease: stageLevel(who.sanity, who.thresholdShift) }, now);
    if (foggy) drawFogEdges(g, VIEW_W, VIEW_H);
    const aside = (this.insetRight - HUD.right) / (BALANCE.visual.satchelWidth - HUD.right);   // 0: no side panel, 1: fully open
    drawMinimap(g, run, VIEW_W - 10 - aside * BALANCE.visual.satchelWidth, 10 + aside * HUD.top);
    this.updateFog(now, foggy);
    const font = '"Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    if (foggy && reducedMotion()) {       // the steady warning that replaces the flicker
      const label = t('sanity.steadyWarning');
      g.font = 'bold 15px ' + font;
      const w = g.measureText(label).width + 20;
      g.fillStyle = 'rgba(40, 16, 60, 0.92)'; g.fillRect(VIEW_W / 2 - w / 2, 56, w, 26);
      g.fillStyle = '#e6d6ff'; g.fillText(label, VIEW_W / 2, 69);
    }

    // flashing "Satchel full" above the companion
    if (now < this.fullUntil) {
      const p = run.player;
      const on = reducedMotion() || Math.floor(now / 140) % 2 === 0;
      const label = t('log.satchelFull');
      g.font = 'bold 15px ' + font;
      const w = g.measureText(label).width + 16;
      const x = Math.min(Math.max(p.x * T + T / 2 - cam.x, w / 2 + 2), VIEW_W - w / 2 - 2);
      const y = Math.max(p.y * T - cam.y - 14, 14);
      g.fillStyle = on ? '#c0392b' : '#000';
      g.fillRect(x - w / 2, y - 11, w, 22);
      g.fillStyle = on ? '#fff' : '#ff6e5a';
      g.fillText(label, x, y);
    }
  },

  // Show a false reading for a moment, then put the truth back.
  updateFog(now, foggy) {
    const menuOpen = !!this.ctx.overlay.querySelector('.menu-panel, .options-layer');
    if (!foggy || menuOpen || this.finished || reducedMotion()) {
      this.fogSince = null;
      if (this.glitch !== null) { this.glitch = null; this.restoreTruth(); }
      return;
    }
    if (this.fogSince === null) this.fogSince = now;
    const episode = glitchEpisode(now - this.fogSince);
    if (episode === this.glitch) return;
    this.glitch = episode;
    this.restoreTruth();
    if (episode !== null) fogDisplay(this.fogTargets, this.run.rng.seedStr, episode);
  },
  // The world in the pixel layer (16px tiles): ground, walls, props, stairs, items and everyone standing.
  // Returns the lights it passed (in full-size world pixels).
  drawWorld(g, now) {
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
    const place = DUNGEON_BY_ID[run.dungeon];
    const view = this.camera;
    const x0 = Math.floor(view.x / T) - 1, x1 = Math.ceil((view.x + VIEW_W) / T) + 1;
    const y0 = Math.floor(view.y / T) - 1, y1 = Math.ceil((view.y + VIEW_H) / T) + 1;
    const inside = (x, y) => x >= 0 && y >= 0 && x < map.w && y < map.h;
    // only what you have seen counts as open, so the shading never gives the layout away
    const wallAt = (x, y) => !(inside(x, y) && seen[at(x, y)] && map.tiles[at(x, y)] === FLOOR);
    const lights = [];
    const clock = reducedMotion() ? 0 : now;   // moving water, flames and bulbs
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = at(x, y);
        const floor = inside(x, y) && map.tiles[i] === FLOOR;
        if (!inside(x, y) || !seen[i] || (!floor && !near(x, y))) { drawRock(g, place, x, y); continue; }
        const light = drawTile(g, place, !floor, x, y, wallAt, clock);
        if (light && visible[i]) lights.push(light);
        if (!visible[i]) { g.fillStyle = COLORS.remembered; g.fillRect(x * TS, y * TS, TS, TS); }
      }
    }
    // dark rooms are shaded (you only see far into them with a Firefly Jar)
    for (const index of run.dark) {
      const r = map.rooms[index];
      for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
        if (seen[at(x, y)]) { g.fillStyle = COLORS.dark; g.fillRect(x * TS, y * TS, TS, TS); }
      }
    }
    const s = map.stairs;
    if (seen[at(s.x, s.y)]) {
      drawStairs(g, s.x, s.y);
      // a faint violet light rises from the way down
      if (visible[at(s.x, s.y)]) lights.push({ x: s.x * T + T / 2, y: s.y * T + T / 3, radius: 120, colour: '170, 130, 255', strength: 0.55 + (reducedMotion() ? 0 : 0.1 * Math.sin(now / 600)) });
    }
    // a delivery's requester waits where the goal is
    if (run.target && run.job && run.job.type === 'delivery' && seen[at(run.target.x, run.target.y)]) standOn(g, run.job.requester, run.target.x, run.target.y, false, frameAt(now));
    // items, real and imagined (the imagined ones shimmer)
    for (const it of run.items) if (seen[at(it.x, it.y)]) drawLoot(g, it.id, it.x * TS, it.y * TS, now, it.x * 3 + it.y);
    for (const it of run.phantoms.items) if (seen[at(it.x, it.y)]) haze(g, now, it.x * TS, it.y * TS, (h) => drawLoot(h, it.id, 0, 0, now, it.x * 3 + it.y));
    // monsters, real and imagined (only where you can currently see), back to front; the imagined ones shimmer
    for (const e of this.shownEnemies()) {
      const walking = this.walking('e' + e.id, e.x, e.y, now);
      if (run.phantoms.enemies.includes(e)) haze(g, now, e.x * TS, e.y * TS, (h) => drawEnemy(h, { ...e, x: 0, y: 0 }, { x: p.x - e.x }, now, walking));
      else drawEnemy(g, e, p, now, walking);
    }
    // the companion on the field, in the lantern's light; it looks left or right with you
    g.fillStyle = 'rgba(0, 0, 0, 0.35)';
    g.fillRect(p.x * TS + 3, p.y * TS + 13, 10, 2); g.fillRect(p.x * TS + 4, p.y * TS + 15, 8, 1);
    standOn(g, lead(run).species, p.x, p.y, p.facing === 'left', frameAt(now, { walking: this.walking('lead', p.x, p.y, now) }));
    return lights;
  },

  shownEnemies() {
    const { visible, map } = this.run;
    return [...this.run.enemies, ...this.run.phantoms.enemies].filter((e) => visible[e.y * map.w + e.x]).sort((a, b) => a.y - b.y);
  },

  // Full-size marks over the lit world (traps are never shown, even after they go off): the move's range, the goal ring, health bars, state signs,
  // and the arrow that shows which way you face.
  drawMarks(g) {
    const run = this.run;
    const { map, player: p, seen, visible } = run;
    const at = (x, y) => y * map.w + x;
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
    // target (ring)
    if (run.target && seen[at(run.target.x, run.target.y)]) {
      onTile(g, run.target.x, run.target.y, () => {
        g.strokeStyle = COLORS.target; g.lineWidth = 2;
        g.beginPath(); g.arc(0, 0, 7, 0, Math.PI * 2); g.stroke();
      });
    }
    for (const e of this.shownEnemies()) drawEnemyMarks(g, e);
    const cx = p.x * T + T / 2, cy = p.y * T + T / 2;
    // protected: a shield ring; stronger: rising marks; caught in a snare: a band around the feet
    const buffs = lead(run).buffs;
    if (buffs.guard) { g.strokeStyle = 'rgba(143, 180, 232, 0.85)'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, T * 0.56, 0, Math.PI * 2); g.stroke(); }
    if (buffs.power || buffs.wound) drawArt(g, ICONS.up, cx + 20, cy - 24, 2);
    if (p.held > 0) { g.strokeStyle = '#f2ead8'; g.lineWidth = 4; g.setLineDash([6, 4]); g.beginPath(); g.ellipse(cx, cy + 17, 21, 8, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); }
    const [fx, fy] = DIRS[p.facing];
    g.fillStyle = COLORS.facing;
    g.beginPath();
    g.moveTo(cx + fx * 40, cy + fy * 40);
    g.lineTo(cx + fx * 29 - fy * 9, cy + fy * 29 - fx * 9);
    g.lineTo(cx + fx * 29 + fy * 9, cy + fy * 29 + fx * 9);
    g.closePath(); g.fill();
  }
};
