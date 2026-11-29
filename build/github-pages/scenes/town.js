// Town scene (Version A baseline): walk to a counter, press Enter, use that counter's own menu.
// Only one menu can be open at a time. No screen shows the whole kit (Toolbox + Storage + money).
// Esc does nothing here (no accidental exit); reload the page to return to the Title.

import { h } from '../ui/dom.js';
import { input } from '../core/input.js';
import { t } from '../core/i18n.js';
import { TOWN } from '../data/town.js';
import * as telemetry from '../systems/telemetry.js';
import { sfx } from '../core/audio.js';
import { setControls } from '../ui/controls.js';
import { showTip } from '../ui/tips.js';
import { openStorageMenu } from '../ui/storage-menu.js';
import { openShopMenu } from '../ui/shop-menu.js';
import { openJobBoardMenu } from '../ui/jobboard-menu.js';
import { openGateMenu } from '../ui/gate-menu.js';

const T = 40;                 // tile size in px
const OX = 80, OY = 40;       // map origin on the 960x640 stage (20x14 tiles = 800x560)
const FONT = '14px "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif';
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const MENUS = { storage: openStorageMenu, shop: openShopMenu, jobboard: openJobBoardMenu, gate: openGateMenu };

const inRect = (x, y, r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
const counterAt = (x, y) => TOWN.counters.find((c) => inRect(x, y, c)) || null;

export const townScene = {
  enter(ctx) {
    this.player = { x: TOWN.start.x, y: TOWN.start.y };
    this.menuOpen = false;

    const prompt = h('div', { class: 'town-prompt' });
    ctx.overlay.append(
      h('div', { class: 'town-title', i18n: 'town.title' }),
      prompt);
    setControls('town.hint');
    showTip(ctx, 'town');

    const nearby = () => {
      const { x, y } = this.player;
      for (const [dx, dy] of Object.values(DIRS)) {
        const c = counterAt(x + dx, y + dy);
        if (c) return c;
      }
      return null;
    };

    const updatePrompt = () => {
      const c = nearby();
      prompt.textContent = c ? t('town.prompt', { name: t(c.labelKey) }) : '';
    };

    const walk = (action) => {
      if (this.menuOpen) return;
      if (DIRS[action]) {
        const nx = this.player.x + DIRS[action][0];
        const ny = this.player.y + DIRS[action][1];
        if (nx < 0 || ny < 0 || nx >= TOWN.cols || ny >= TOWN.rows || counterAt(nx, ny)) return;
        this.player.x = nx; this.player.y = ny;
        sfx('move');
        if (!inRect(nx, ny, TOWN.home)) telemetry.startPrep(); // prep clock starts when you leave Home
        updatePrompt();
      } else if (action === 'confirm') {
        const c = nearby();
        if (!c) return;
        this.menuOpen = true;
        prompt.textContent = '';
        ctx.overlay.classList.add('menu-open');
        telemetry.noteMenuOpened();
        sfx('confirm');
        showTip(ctx, c.id);   // first-time tip for this counter
        MENUS[c.id](ctx, () => {   // onClose: back to walking
          this.menuOpen = false;
          ctx.overlay.classList.remove('menu-open');
          input.setHandler(walk);
          updatePrompt();
        });
      }
    };

    input.setHandler(walk);
    updatePrompt();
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

    // Player
    g.fillStyle = '#ffb454';
    g.fillRect(OX + this.player.x * T + 8, OY + this.player.y * T + 8, T - 16, T - 16);
  }
};
