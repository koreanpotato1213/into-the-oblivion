import { state, onStateChange } from './core/state.js';
import * as i18n from './core/i18n.js';
import { input } from './core/input.js';
import { SceneManager } from './core/scenes.js';
import { h } from './ui/dom.js';
import { titleScene } from './scenes/title.js';
import { townScene } from './scenes/town.js';
import { prepScene } from './scenes/prep.js';
import { dungeonScene } from './scenes/dungeon.js';
import { resultsScene } from './scenes/results.js';
import { dataScene } from './scenes/data.js';
import * as telemetry from './systems/telemetry.js';

const W = 960, H = 640;
const stage = document.getElementById('stage');
const canvas = document.getElementById('game');
const overlay = document.getElementById('overlay');
const hud = document.getElementById('hud');

// Scale the fixed 960x640 stage to fit the window, keeping aspect ratio.
function fit() {
  const s = Math.min(window.innerWidth / W, window.innerHeight / H);
  const x = (window.innerWidth - W * s) / 2;
  const y = (window.innerHeight - H * s) / 2;
  stage.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
}
window.addEventListener('resize', fit);
fit();

const scenes = new SceneManager({ overlay, canvas, g: canvas.getContext('2d') });
scenes.register('title', titleScene);
scenes.register('town', townScene);
scenes.register('prep', prepScene);
scenes.register('dungeon', dungeonScene);
scenes.register('results', resultsScene);
scenes.register('data', dataScene);

// HUD: seed and version on every screen except Title (which shows them itself).
function renderHud() {
  hud.replaceChildren(
    h('span', { class: 'hud-item' }, h('span', { i18n: 'hud.seed' }), h('span', { class: 'mono' }, state.seed)),
    h('span', { class: 'hud-item' }, h('span', { i18n: 'hud.version' }), h('span', { class: 'mono', i18n: 'version.' + state.version })));
  i18n.apply(hud);
}
scenes.onChange((name) => hud.classList.toggle('hidden', name === 'title'));
onStateChange(renderHud);

i18n.setLang(state.lang);
renderHud();
input.init();
telemetry.installInputCounters();
scenes.go('title');

function frame() {
  const g = scenes.ctx.g;
  g.fillStyle = '#14161c';
  g.fillRect(0, 0, W, H);
  scenes.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
