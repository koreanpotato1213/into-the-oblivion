// Full-screen dialogue scenes over a dim lantern glow:
//   'story'  a written scene by id (opening, ending, ...), params { id, next, nextParams }
//   'taken'  a failed job, params { job, next } (a failed story job has its own scene)
// The game is already saved when these play.

import { h } from '../ui/dom.js';
import { t } from '../core/i18n.js';
import { openDialogue } from '../ui/dialogue.js';
import { toDialogue } from '../ui/story-lines.js';
import { SCENES, takenScene } from '../data/story.js';

function drawGlow(g) {
  g.fillStyle = '#04030a';
  g.fillRect(0, 0, 960, 640);
  const glow = g.createRadialGradient(480, 250, 10, 480, 250, 260);
  glow.addColorStop(0, 'rgba(255, 198, 92, 0.10)');
  glow.addColorStop(1, 'rgba(255, 198, 92, 0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, 960, 640);
}

function play(ctx, lines, headingKey, onDone) {
  const root = h('div', { class: 'screen story-screen' }, h('h2', { class: 'sr-only' }, t(headingKey)));
  ctx.overlay.append(root);
  openDialogue(root, lines, onDone);
}

export const storyScene = {
  enter(ctx, { id, next, nextParams }) {
    this.id = id;
    play(ctx, toDialogue(SCENES[id]), 'game.title', () => ctx.scenes.go(next, nextParams));
  },
  render: drawGlow
};

export const takenJobScene = {
  enter(ctx, { job, next }) {
    const lines = job.story ? SCENES['story_fail_' + job.act] : takenScene(job);
    play(ctx, toDialogue(lines, { requester: job.requester }), 'results.jobFailed', () => ctx.scenes.go(next));
  },
  render: drawGlow
};