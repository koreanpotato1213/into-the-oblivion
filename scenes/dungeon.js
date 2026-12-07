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
import { drawSprite, spriteSize, frameAt } from '../ui/sprite.js';
import { createMotion } from '../ui/motion.js';
import { partyFromRoster, lead, swapChoices } from '../systems/team.js';
import { recordJobSuccess } from '../systems/roster.js';
import { openRecruitMenu } from '../ui/recruit-menu.js';
import { addRecruit, recruitableSpecies, applyRunGrowth, memberById } from '../systems/roster.js';
import { statsFor, skillPointsFor, choicesLeft, levelProgress } from '../systems/growth.js';
import { resolveJob } from '../systems/jobs.js';
import { completeAct, rollVisitors, ACTS } from '../systems/story.js';
import { DUNGEON_BY_ID } from '../data/dungeons.js';
import { BESTIARY_IDS } from '../data/species.js';
import { drawTile, drawRock, drawDepth, drawDecor, drawGlow } from '../ui/tileset.js';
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
  light: 'rgba(255, 198, 92, 0.18)', range: 'rgba(110, 190, 255, 0.28)', rangeHit: 'rgba(255, 92, 70, 0.55)', facing: '#ffc65c', stairs: '#8a6ac0', target: '#f2d36b'
};

// Runs `draw` in a 20px-tile coordinate system centred on the tile.
function onTile(g, x, y, draw) {
  g.save();
  g.translate(x * T + T / 2, y * T + T / 2);
  g.scale(U, U);
  draw();
  g.restore();
}

// A wild monster (or an illusion of one: they are drawn exactly alike). It looks toward you.
// 16px art at x3 and 24px art at x2 both fill one 48px tile.
function drawEnemy(g, e, player, now, walking) {
  g.globalAlpha = e.sleep > 0 ? 0.45 : 1;
  const frame = e.sleep > 0 ? undefined : frameAt(now, { walking, phase: Number(String(e.id).replace(/\D/g, '')) });
  drawSprite(g, e.type, e.x * T, e.y * T - 2, T / spriteSize(e.type), player.x < e.x, frame);
  g.globalAlpha = 1;
  if (e.hp < e.maxHp) {
    g.fillStyle = '#000'; g.fillRect(e.x * T + 4, e.y * T - 5, T - 8, 5);
    g.fillStyle = '#7bd88f'; g.fillRect(e.x * T + 5, e.y * T - 4, (T - 10) * (e.hp / e.maxHp), 3);
  }
  // signs for its state: asleep or stunned, weakened
  if (e.sleep > 0) drawArt(g, ICONS.moon, e.x * T + T - 8, e.y * T + 6, 2);
  if (e.weak) drawArt(g, ICONS.down, e.x * T + 8, e.y * T + 6, 2);
  if (e.bounty) drawArt(g, ICONS.star, e.x * T + T / 2, e.y * T - 12, 2);   // a bounty's marked quarry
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
      if (this.finished || !run.offer || ctx.overlay.querySelector('.recruit-panel')) return;
      if (this.selected !== null) choose(null);
      openRecruitMenu(ctx, run, { perform, onClose: () => { input.setHandler(handler); } });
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
    const cam = cameraFor(run.map, run.player, T, VIEW_W, VIEW_H, { ...HUD, right: this.insetRight });
    this.camera = cam;
    g.save();
    g.translate(ox - cam.x, oy - cam.y);
    this.drawMap(g);
    drawFireflies(g, run, DUNGEON_BY_ID[run.dungeon].tileset, now, T);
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

    const place = DUNGEON_BY_ID[run.dungeon];
    const view = this.camera || { x: 0, y: 0 };
    const x0 = Math.floor(view.x / T) - 1, x1 = Math.ceil((view.x + VIEW_W) / T) + 1;
    const y0 = Math.floor(view.y / T) - 1, y1 = Math.ceil((view.y + VIEW_H) / T) + 1;
    const inside = (x, y) => x >= 0 && y >= 0 && x < map.w && y < map.h;
    // only what you have seen counts as open, so the shading never gives the layout away
    const wallAt = (x, y) => !(inside(x, y) && seen[at(x, y)] && map.tiles[at(x, y)] === FLOOR);
    const lights = [];
    const clock = reducedMotion() ? 0 : performance.now();   // moving water, flames and bulbs
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = at(x, y);
        const floor = inside(x, y) && map.tiles[i] === FLOOR;
        if (!inside(x, y) || !seen[i] || (!floor && !near(x, y))) { drawRock(g, place, x, y, T); continue; }
        drawTile(g, place, !floor, x, y, T, clock);
        drawDepth(g, !floor, x, y, T, wallAt);
        const light = drawDecor(g, place, !floor, x, y, T, wallAt, clock);
        if (light && visible[i]) lights.push(light);
        if (!visible[i]) { g.fillStyle = COLORS.remembered; g.fillRect(x * T, y * T, T, T); }
      }
    }
    g.globalCompositeOperation = 'lighter';
    lights.forEach((light) => drawGlow(g, light));
    g.globalCompositeOperation = 'source-over';
    // dark rooms are shaded (you only see far into them with a Firefly Jar)
    for (const index of run.dark) {
      const r = map.rooms[index];
      for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
        if (seen[at(x, y)]) { g.fillStyle = COLORS.dark; g.fillRect(x * T, y * T, T, T); }
      }
    }
    // traps that have gone off (the others are hidden)
    for (const trap of run.traps) {
      if (!trap.spent || !seen[at(trap.x, trap.y)]) continue;
      onTile(g, trap.x, trap.y, () => {
        g.strokeStyle = 'rgba(255, 120, 100, 0.75)'; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(-5, -5); g.lineTo(5, 5); g.moveTo(5, -5); g.lineTo(-5, 5); g.stroke();
        g.strokeRect(-7, -7, 14, 14);
      });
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
      onTile(g, s.x, s.y, () => {
        g.fillStyle = COLORS.stairs; g.fillRect(-8, -8, 16, 16);
        g.fillStyle = '#1a1030'; g.beginPath(); g.moveTo(-5, -4); g.lineTo(5, -4); g.lineTo(0, 5); g.closePath(); g.fill();
      });
    }
    // a delivery's requester waits where the goal is
    if (run.target && run.job && run.job.type === 'delivery' && seen[at(run.target.x, run.target.y)]) drawSprite(g, run.job.requester, run.target.x * T, run.target.y * T - 2, T / spriteSize(run.job.requester), false, frameAt(performance.now()));
    // target (ring)
    if (run.target && seen[at(run.target.x, run.target.y)]) {
      onTile(g, run.target.x, run.target.y, () => {
        g.strokeStyle = COLORS.target; g.lineWidth = 2;
        g.beginPath(); g.arc(0, 0, 7, 0, Math.PI * 2); g.stroke();
      });
    }
    // items, real and imagined
    for (const it of [...run.items, ...run.phantoms.items]) if (seen[at(it.x, it.y)]) drawItemArt(g, it.id, it.x * T + T / 2, it.y * T + T / 2, 3);
    // monsters, real and imagined (only where you can currently see)
    // (back to front, so a taller picture overlaps the one behind it)
    const now = performance.now();
    for (const e of [...run.enemies, ...run.phantoms.enemies].sort((a, b) => a.y - b.y)) if (visible[at(e.x, e.y)]) drawEnemy(g, e, p, now, this.walking('e' + e.id, e.x, e.y, now));
    // the companion on the field, standing in the lantern's light
    const cx = p.x * T + T / 2, cy = p.y * T + T / 2;
    // your lantern: warm near you, the far side of the room fades into the dark
    const lantern = g.createRadialGradient(cx, cy, T * 0.4, cx, cy, T * 6);
    lantern.addColorStop(0, 'rgba(255, 198, 92, 0.16)');
    lantern.addColorStop(0.35, 'rgba(255, 198, 92, 0.04)');
    lantern.addColorStop(1, 'rgba(2, 2, 10, 0.26)');
    g.fillStyle = lantern;
    g.fillRect(cx - VIEW_W * 1.5, cy - VIEW_H * 1.5, VIEW_W * 3, VIEW_H * 3);
    g.fillStyle = COLORS.light;
    g.beginPath(); g.arc(cx, cy, T * 0.9, 0, Math.PI * 2); g.fill();
    // one tile wide; it looks left or right with you
    const species = lead(run).species;
    g.fillStyle = 'rgba(0, 0, 0, 0.35)';
    g.beginPath(); g.ellipse(cx, cy + 19, 16, 5, 0, 0, Math.PI * 2); g.fill();
    drawSprite(g, species, cx - 24, cy - 28, T / spriteSize(species), p.facing === 'left', frameAt(now, { walking: this.walking('lead', p.x, p.y, now) }));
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
