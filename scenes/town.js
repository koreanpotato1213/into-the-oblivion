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
import { SCENES, VISITS } from '../data/story.js';
import { BALANCE } from '../data/balance.js';
import { openDialogue } from '../ui/dialogue.js';
import { toDialogue } from '../ui/story-lines.js';
import { createVisitors } from '../ui/visitors.js';
import { memberLabel } from '../ui/member-label.js';

const T = 40;                 // tile size in px
const OX = 80, OY = 40;       // map origin on the 960x640 stage (20x14 tiles = 800x560)
const FONT = '14px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif';
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const MENUS = { storage: openStorageMenu, shop: openShopMenu, jobboard: openJobBoardMenu, home: openRosterMenu, trainer: openTrainerMenu };
// The Lantern House (your base) is a rug you can stand on, not a counter.
const HOME = Object.freeze({ id: 'home', labelKey: 'town.home' });

const inRect = (x, y, r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
const counterAt = (x, y) => TOWN.counters.find((c) => inRect(x, y, c)) || null;

export const townScene = {
  enter(ctx, params) {
    this.ctx = ctx;
    const from = (params && params.pos) || TOWN.start;
    this.player = { x: from.x, y: from.y };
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
        const v = visitors.at(x + dx, y + dy);
        if (v) return { id: 'visitor', visitor: v };
      }
      return inRect(x, y, TOWN.home) ? HOME : null;
    };

    const updatePrompt = () => {
      const c = nearby();
      prompt.textContent = !c ? '' : c.visitor ? t('town.talk', { name: memberLabel(c.visitor) }) : t('town.prompt', { name: t(c.labelKey) });
    };

    const walk = (action) => {
      if (this.menuOpen) return;
      if (DIRS[action]) {
        const nx = this.player.x + DIRS[action][0];
        const ny = this.player.y + DIRS[action][1];
        if (nx < 0 || ny < 0 || nx >= TOWN.cols || ny >= TOWN.rows || counterAt(nx, ny) || visitors.at(nx, ny)) return;
        this.player.x = nx; this.player.y = ny;
        sfx('move');
        updatePrompt();
      } else if (action === 'confirm') {
        const c = nearby();
        if (!c) return;
        sfx('confirm');
        if (c.id === 'gate') { ctx.scenes.go('prep'); return; }
        if (c.visitor) { talkTo(c.visitor); return; }
        this.menuOpen = true;
        prompt.textContent = '';
        ctx.overlay.classList.add('menu-open');
        showTip(ctx, c.id);   // first-time tip for this counter
        MENUS[c.id](ctx, () => {   // onClose: back to walking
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
      const lines = VISITS[v.species];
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
  render(g) {
    g.fillStyle = '#1b2a22';
    g.fillRect(OX, OY, TOWN.cols * T, TOWN.rows * T);
    g.strokeStyle = '#223329';
    g.lineWidth = 1;
    g.beginPath();
    for (let x = 0; x <= TOWN.cols; x++) { g.moveTo(OX + x * T + 0.5, OY); g.lineTo(OX + x * T + 0.5, OY + TOWN.rows * T); }
    for (let y = 0; y <= TOWN.rows; y++) { g.moveTo(OX, OY + y * T + 0.5); g.lineTo(OX + TOWN.cols * T, OY + y * T + 0.5); }
    g.stroke();

    g.font = FONT;
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';

    // Home (walkable rug)
    const hm = TOWN.home;
    g.fillStyle = '#2c3a52';
    g.fillRect(OX + hm.x * T, OY + hm.y * T, hm.w * T, hm.h * T);
    g.fillStyle = '#e8ecf4';
    g.fillText(t('town.home'), OX + (hm.x + hm.w / 2) * T, OY + hm.y * T + 16);

    // Counters: a coloured block with a small shape on top, label above
    for (const c of TOWN.counters) {
      const px = OX + c.x * T, py = OY + c.y * T, w = c.w * T, hh = c.h * T;
      g.fillStyle = c.color;
      g.fillRect(px + 2, py + 2, w - 4, hh - 4);
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.beginPath();
      if (c.id === 'storage') g.rect(px + w / 2 - 8, py + hh / 2 - 8, 16, 16);
      else if (c.id === 'shop') { g.moveTo(px + w / 2, py + 8); g.lineTo(px + w / 2 + 10, py + hh - 8); g.lineTo(px + w / 2 - 10, py + hh - 8); g.closePath(); }
      else if (c.id === 'jobboard') g.rect(px + w / 2 - 12, py + 10, 24, hh - 20);
      else g.arc(px + w / 2, py + hh / 2, 9, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#e8ecf4';
      g.fillText(t(c.labelKey), px + w / 2, py - 6);
    }

    if (this.visitors) this.visitors.draw(g, OX, OY, T);

    // Player
    g.fillStyle = '#ffb454';
    g.fillRect(OX + this.player.x * T + 8, OY + this.player.y * T + 8, T - 16, T - 16);
  }
};
