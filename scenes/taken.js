// A failed job: a short scene of the requester being taken by the horrors.
// The game is already saved when this plays. params: { job, next: 'results' | 'lost' }

import { h } from '../ui/dom.js';
import { t } from '../core/i18n.js';
import { displayName } from '../core/state.js';
import { getSettings } from '../core/settings.js';
import { openDialogue } from '../ui/dialogue.js';
import { takenScene } from '../data/story.js';

export const takenJobScene = {
  enter(ctx, params) {
    const { job, next } = params;
    const who = t('species.' + job.requester);
    const lang = getSettings().lang;
    const fill = (s) => s.replaceAll('{name}', displayName()).replaceAll('{who}', who);
    const speakers = {
      narrator: { name: '', portrait: null },
      requester: { name: who, portrait: job.requester },
      voice: { name: t('dialogue.voice'), portrait: 'voice' }
    };
    const lines = takenScene(job).map((l) => ({ ...speakers[l.speaker], text: fill(l[lang]), kind: l.speaker }));
    const root = h('div', { class: 'screen taken-screen' }, h('h2', { class: 'sr-only' }, t('results.jobFailed')));
    ctx.overlay.append(root);
    openDialogue(root, lines, () => ctx.scenes.go(next));
  },

  render(g) {
    g.fillStyle = '#04030a';
    g.fillRect(0, 0, 960, 640);
    const glow = g.createRadialGradient(480, 250, 10, 480, 250, 260);
    glow.addColorStop(0, 'rgba(255, 198, 92, 0.10)');
    glow.addColorStop(1, 'rgba(255, 198, 92, 0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, 960, 640);
  }
};