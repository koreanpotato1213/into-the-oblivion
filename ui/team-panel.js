// The dungeon team display: every companion with HP, Sanity and Focus; the one on the field is
// highlighted. (The full move details of that one are in the move bar.)

import { h } from './dom.js';
import { t } from '../core/i18n.js';
import { BALANCE } from '../data/balance.js';
import { portrait } from './portrait.js';
import { memberLabel } from './member-label.js';
import { stageLevel } from '../systems/mind.js';

function meter(cls) {
  const value = h('span', { class: 'mono' });
  const fill = h('div', { class: 'fill ' + cls });
  return { row: h('div', { class: 'meter' }, h('div', { class: 'bar' }, fill), value), set: (cur, max, text) => { value.textContent = text; fill.style.width = (100 * cur / max) + '%'; } };
}

export function teamPanel(run) {
  const cards = run.team.map((m) => {
    const name = h('span', { class: 'who' });
    const tag = h('span', { class: 'tag' });
    const hp = meter('hp');
    const sanity = meter('sanity');
    const focus = h('div', { class: 'focus' });
    const el = h('div', { class: 'member' }, h('div', { class: 'member-top' }, portrait(m.species, 24), h('div', {}, name, tag)), hp.row, sanity.row, focus);
    return { el, name, tag, hp, sanity, focus };
  });

  const update = () => {
    run.team.forEach((m, i) => {
      const c = cards[i];
      const active = i === run.active;
      c.el.classList.toggle('active', active);
      c.el.classList.toggle('fainted', m.fainted);
      c.name.textContent = memberLabel(m) + ' ' + t('growth.lv', { n: m.level });
      const buffs = Object.entries(m.buffs).map(([stat, b]) => t('dungeon.buff.' + stat, { n: b.amount, turns: b.turns }));
      c.tag.textContent = [m.fainted ? t('dungeon.fainted') : active ? t('dungeon.onField') : t('dungeon.benched'), ...buffs].join(' · ');
      c.hp.set(m.hp, m.maxHp, t('dungeon.hpValue', { cur: m.hp, max: m.maxHp }));
      const level = stageLevel(m.sanity, m.thresholdShift);
      c.sanity.set(m.sanity, BALANCE.team.sanityMax, t('dungeon.sanityValue', { cur: m.sanity }) + (level ? ' · ' + t('sanity.state.' + level) : ''));
      c.el.classList.toggle('uneasy', level > 0);
      c.focus.textContent = t('dungeon.focusSummary', { list: m.moves.map((id) => m.focus[id]).join(' · ') });
      c.focus.classList.toggle('empty', m.moves.every((id) => m.focus[id] === 0));
    });
  };

  return { el: h('div', { class: 'team' }, cards.map((c) => c.el)), update, activeEl: () => cards[run.active].el };
}