import { applySettings } from './core/settings.js';
import { input } from './core/input.js';
import { SceneManager } from './core/scenes.js';
import { initMusic, playMusic } from './core/music.js';
import { SCENE_MUSIC } from './data/music.js';
import { DUNGEON_BY_ID } from './data/dungeons.js';
import { toggleOptions, forgetOptions } from './ui/options-menu.js';
import { titleScene } from './scenes/title.js';
import { nameScene } from './scenes/name.js';
import { starterScene } from './scenes/starter.js';
import { townScene } from './scenes/town.js';
import { prepScene } from './scenes/prep.js';
import { dungeonScene } from './scenes/dungeon.js';
import { resultsScene } from './scenes/results.js';
import { lostScene } from './scenes/lost.js';
import { storyScene, takenJobScene } from './scenes/story-scene.js';

const W = 960, H = 640;
const stage = document.getElementById('stage');
const canvas = document.getElementById('game');
const overlay = document.getElementById('overlay');

// Scale the fixed 960x640 stage to fit the window, keeping aspect ratio.
function fit() {
  const s = Math.min(window.innerWidth / W, window.innerHeight / H);
  const x = (window.innerWidth - W * s) / 2;
  const y = (window.innerHeight - H * s) / 2;
  stage.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
}
window.addEventListener('resize', fit);
fit();

export const scenes = new SceneManager({ overlay, canvas, g: canvas.getContext('2d') });
scenes.register('title', titleScene);
scenes.register('name', nameScene);
scenes.register('starter', starterScene);
scenes.register('town', townScene);
scenes.register('prep', prepScene);
scenes.register('dungeon', dungeonScene);
scenes.register('results', resultsScene);
scenes.register('lost', lostScene);
scenes.register('taken', takenJobScene);
scenes.register('story', storyScene);
scenes.onChange(forgetOptions);
// each dungeon has its own music cue
scenes.onChange((name) => playMusic(name === 'dungeon' ? DUNGEON_BY_ID[scenes.scene.run.dungeon].music : SCENE_MUSIC[name]));

applySettings();                                     // language, volume, controls panel, distortion
initMusic();                                         // before input, so the first key unlocks sound
input.init();
input.setOptionsHook(() => toggleOptions(scenes));   // Esc: options in the plaza and dungeon
scenes.go('title');

function frame() {
  const g = scenes.ctx.g;
  g.fillStyle = '#14161c';
  g.fillRect(0, 0, W, H);
  scenes.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);