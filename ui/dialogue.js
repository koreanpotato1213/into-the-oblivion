// The dialogue box: portrait, name and text. The text appears at the speed set in Settings.
// Enter (or a click) first shows the whole line, then goes to the next one. Backspace skips the scene.

import { h } from './dom.js';
import { t } from '../core/i18n.js';
import { input } from '../core/input.js';
import { sfx } from '../core/audio.js';
import { getSettings } from '../core/settings.js';
import { BALANCE } from '../data/balance.js';
import { portrait } from './portrait.js';
import { setControls } from './controls.js';

// lines: [{ name, portrait: id | null, text, kind }]
export function openDialogue(parent, lines, onDone) {
  const face = h('div', { class: 'dialogue-face' });
  const name = h('div', { class: 'dialogue-name' });
  const text = h('p', { class: 'dialogue-text' });
  const more = h('span', { class: 'dialogue-more' }, '▼');
  const box = h('div', { class: 'dialogue', role: 'dialog' }, face, h('div', { class: 'dialogue-body' }, name, text, more));
  parent.append(box);
  let index = -1, shown = 0, timer = null;

  const stop = () => { if (timer !== null) clearInterval(timer); timer = null; };
  const complete = () => { stop(); shown = lines[index].text.length; text.textContent = lines[index].text; more.classList.remove('hidden'); };
  const typing = () => timer !== null;

  const show = (i) => {
    index = i; shown = 0;
    const line = lines[i];
    face.replaceChildren(...(line.portrait ? [portrait(line.portrait)] : []));
    face.classList.toggle('hidden', !line.portrait);
    name.textContent = line.name || '';
    box.className = 'dialogue ' + (line.kind || '');
    text.textContent = '';
    more.classList.add('hidden');
    stop();
    timer = setInterval(() => {
      // if the scene changed underneath, stop quietly
      if (!box.isConnected) { stop(); return; }
      shown++;
      text.textContent = line.text.slice(0, shown);
      if (shown >= line.text.length) complete();
    }, BALANCE.dialogue[getSettings().textSpeed]);
  };

  const advance = () => {
    if (typing()) { complete(); return; }
    sfx('tick');
    if (index + 1 < lines.length) show(index + 1);
    else { box.remove(); onDone(); }
  };

  const skip = () => { stop(); sfx('cancel'); box.remove(); onDone(); };
  box.addEventListener('click', advance);
  setControls('dialogue.hint');
  input.setHandler((action) => {
    if (action === 'confirm' || action === 'wait') advance();
    else if (action === 'cancel') skip();
  });
  show(0);
  return box;
}