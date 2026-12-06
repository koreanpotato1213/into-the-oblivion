// Waylight Square: walk to a place, press Enter. The Threshold (dungeon gate) opens the Prep screen,
// which is the normal way to prepare; the other counters stay available. Returning here auto-saves.

import { h } from '../ui/dom.js';
import { input } from '../core/input.js';
import { t } from '../core/i18n.js';
import { displayName } from '../core/state.js';
import { TOWN } from '../data/town.js';
import { sfx } from '../core/audio.js';
import { setControls } from '../ui/controls.js';
import { showTip } from '../ui/tips.js';
import { persist } from '../ui/persist.js';
import { openStorageMenu } from '../ui/storage-menu.js';
import { openShopMenu } from '../ui/shop-menu.js';
import { openJobBoardMenu } from '../ui/jobboard-menu.js';
import { openRosterMenu } from '../ui/roster-menu.js';
import { openTrainerMenu } from '../ui/trainer-menu.js';
import { openJoinScene } from '../ui/join-scene.js';
import { state } from '../core/state.js';
import { clearPendingJoin } from '../systems/roster.js';
import { dequeueScene } from '../systems/story.js';
import { SCENES, VISITS, AT_HOME } from '../data/story.js';
import { BALANCE } from '../data/balance.js';
import { openDialogue } from '../ui/dialogue.js';
import { toDialogue } from '../ui/story-lines.js';
import { createVisitors } from '../ui/visitors.js';
import { drawPlaza } from '../ui/plaza-view.js';
import { createMotion } from '../ui/motion.js';
import { reducedMotion } from '../ui/feedback.js';
import { TALK, CAST } from '../data/story.js';
import { pick } from '../ui/story-lines.js';
import { ACTS } from '../systems/story.js';
import { memberLabel } from '../ui/member-label.js';

const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const MENUS = { storage: openStorageMenu, shop: openShopMenu, jobboard: openJobBoardMenu, home: openRosterMenu, trainer: openTrainerMenu };

const inRect = (x, y, r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
const npcAt = (x, y) => TOWN.npcs.find((n) => n.x === x && n.y === y) || null;
const counterAt = (x, y) => TOWN.counters.find((c) => inRect(x, y, c)) || null;

export const townScene = {
  enter(ctx, params) {
    this.ctx = ctx;
    const from = (params && params.pos) || TOWN.start;
    this.player = { x: from.x, y: from.y };
    // where the Keeper is drawn: glides from the last tile to this one
    this.facing = 'up';   // looking up the street
    this.insetRight = 0;
    this.walking = createMotion();   // visitors show walk frames when they stroll
    this.glide = { fromX: from.x, fromY: from.y, since: -1e9 };
    this.menuOpen = false;
    persist();   // auto-save on returning to the plaza
    const visitors = createVisitors(state, this.player);
    this.visitors = visitors;
    this.stroll = setInterval(() => { if (!this.menuOpen) { visitors.wander(this.player); updatePrompt(); } }, BALANCE.visitors.wanderMs);

    const prompt = h('div', { class: 'town-prompt' });
    ctx.overlay.append(
      h('div', { class: 'town-title' }, `${t('town.title')} · ${displayName()}`),
      prompt);
    setControls('town.hint');
    showTip(ctx, 'town');

    const nearby = () => {
      const { x, y } = this.player;
      for (const [dx, dy] of Object.values(DIRS)) {
        const c = counterAt(x + dx, y + dy);
        if (c) return c;
      }
      for (const [dx, dy] of Object.values(DIRS)) {
        const n = npcAt(x + dx, y + dy);
        if (n) return { id: 'npc', npc: n };
      }
      for (const [dx, dy] of Object.values(DIRS)) {
        const v = visitors.at(x + dx, y + dy);
        if (v) return { id: 'visitor', visitor: v };
      }
      return null;
    };

    const updatePrompt = () => {
      const c = nearby();
      prompt.textContent = !c ? '' : c.npc ? t('town.talk', { name: pick(CAST[c.npc.id]) }) : c.visitor ? t('town.talk', { name: memberLabel(c.visitor) }) : t('town.prompt', { name: t(c.labelKey) });
    };

    const walk = (action) => {
      if (this.menuOpen) return;
      if (DIRS[action]) {
        const nx = this.player.x + DIRS[action][0];
        const ny = this.player.y + DIRS[action][1];
        this.facing = action;    // turn even when something is in the way
        if (nx < 0 || ny < 0 || nx >= TOWN.cols || ny >= TOWN.rows || counterAt(nx, ny) || npcAt(nx, ny) || visitors.at(nx, ny)) return;
        this.glide = { fromX: this.player.x, fromY: this.player.y, since: performance.now() };
        this.player.x = nx; this.player.y = ny;
        sfx('move');
        updatePrompt();
      } else if (action === 'confirm') {
        const c = nearby();
        if (!c) return;
        sfx('confirm');
        if (c.id === 'gate') { ctx.scenes.go('prep'); return; }
        if (c.visitor) { talkTo(c.visitor); return; }
        if (c.npc) {   // a word that follows the story
          converse(toDialogue([TALK[c.npc.id][Math.min(state.story.act, ACTS + 1) - 1]]), resume);
          return;
        }
        this.menuOpen = true;
        prompt.textContent = '';
        ctx.overlay.classList.add('menu-open');
        showTip(ctx, c.id);   // first-time tip for this counter
        MENUS[c.id](ctx, () => {   // onClose: back to walking
          persist();   // what you changed there is kept even if the page closes now
          this.menuOpen = false;
          ctx.overlay.classList.remove('menu-open');
          input.setHandler(walk);
          updatePrompt();
        });
      }
    };

    const resume = () => {
      this.menuOpen = false;
      ctx.overlay.classList.remove('menu-open');
      setControls('town.hint');
      input.setHandler(walk);
      updatePrompt();
    };

    // a conversation or story scene over the square
    const converse = (lines, onDone) => {
      this.menuOpen = true;
      prompt.textContent = '';
      ctx.overlay.classList.add('menu-open');
      const root = h('div', { class: 'screen dim plaza-scene' });
      ctx.overlay.append(root);
      openDialogue(root, lines, () => { root.remove(); onDone(); });
    };

    const talkTo = (v) => {
      const lines = (v.kind === 'visitor' ? VISITS : AT_HOME)[v.species];
      const line = lines[v.talked % lines.length];
      v.talked++;
      converse(toDialogue([line], { requester: v.species, who: memberLabel(v) }), resume);
    };

    // a companion that joined after the last job appears now (no name prompt)
    const showJoins = () => {
      const id = state.roster.pendingJoin[0];
      if (id === undefined) { resume(); return; }
      this.menuOpen = true;
      prompt.textContent = '';
      ctx.overlay.classList.add('menu-open');
      openJoinScene(ctx, state.roster, id, () => {
        state.roster = clearPendingJoin(state.roster, id);
        persist();
        showJoins();
      });
    };

    // waiting story scenes play first, then new companions
    const showStory = () => {
      const id = state.story.queue[0];
      if (id === undefined) { showJoins(); return; }
      converse(toDialogue(SCENES[id]), () => {
        state.story = dequeueScene(state.story);
        persist();
        showStory();
      });
    };

    resume();
    if (state.story.queue.length || state.roster.pendingJoin.length) showStory();
  },

  exit() {
    clearInterval(this.stroll);
  },
  pause() {
    return {
      inDungeon: false,
      saveAndQuit: () => persist(),
      relocalize: () => this.ctx.scenes.go('town', { pos: { ...this.player } })
    };
  },
  // Where the Keeper is on screen right now (between two tiles while stepping).
  keeperNow(time) {
    const { fromX, fromY, since } = this.glide;
    const k = Math.min(1, Math.max(0, (time - since) / BALANCE.pixelArt.stepMs));
    const walking = time - since < BALANCE.pixelArt.stepMs * 1.4;
    return { x: fromX + (this.player.x - fromX) * k, y: fromY + (this.player.y - fromY) * k, facing: this.facing, walking };
  },

  render(g) {
    const time = performance.now();
    // slide the view aside while a menu is docked at the right
    const wanted = this.ctx.overlay.querySelector('.side-shell') ? BALANCE.visual.townPanelWidth : 0;
    const gap = wanted - this.insetRight;
    this.insetRight = reducedMotion() || Math.abs(gap) < 1 ? wanted : this.insetRight + gap * 0.25;
    this.camera = drawPlaza(g, { insetRight: this.insetRight, keeper: this.keeperNow(time), visitors: this.visitors ? this.visitors.list : [], walking: this.walking }, time);
  }
};
