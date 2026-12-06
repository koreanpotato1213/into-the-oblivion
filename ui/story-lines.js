// Turns written lines (data/story.js) into dialogue lines: names, portraits and the current language.

import { t } from '../core/i18n.js';
import { displayName } from '../core/state.js';
import { getSettings } from '../core/settings.js';
import { CAST } from '../data/story.js';

export const pick = (text) => text[getSettings().lang] || text.en;

// context: { requester: speciesId, who: shown name, keepsake: id, quarry: speciesId }
export function toDialogue(lines, context = {}) {
  const lang = getSettings().lang;
  const who = context.who || (context.requester ? t('species.' + context.requester) : '');
  const fill = (s) => s.replaceAll('{name}', displayName()).replaceAll('{who}', who)
    .replaceAll('{keepsake}', context.keepsake ? t('keepsake.' + context.keepsake) : '')
    .replaceAll('{quarry}', context.quarry ? t('species.' + context.quarry) : '');
  const speaker = (id) => {
    if (id === 'narrator') return { name: '', portrait: null };
    if (id === 'voice') return { name: t('dialogue.voice'), portrait: 'voice' };
    if (id === 'requester') return { name: who, portrait: context.requester || null };
    return { name: CAST[id][lang], portrait: id };
  };
  return lines.map((l) => ({ ...speaker(l.speaker), text: fill(l[lang]), kind: l.speaker }));
}

export const fillLine = (line, context) => toDialogue([line], context)[0].text;