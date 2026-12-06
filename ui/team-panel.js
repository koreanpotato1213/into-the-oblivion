// The dungeon team display (top left): the companion on the field large, the others small.
// A heart bar, a Sanity bar with a notch where each kind of trouble begins, and rings for anything
// temporary. No numbers.

import { h } from './dom.js';
import { t } from '../core/i18n.js';
import { BALANCE } from '../data/balance.js';
import { portrait } from './portrait.js';
import { memberLabel } from './member-label.js';
import { stageLevel } from '../systems/mind.js';
import { icon, itemIcon } from './icon.js';
import { bar, timer } from './meters.js';

const MAX = BALANCE.team.sanityMax;
const BUFF_SIGN = {
  power: () => icon('sword', 2), guard: () => icon('shield', 2), wound: () => icon('wound', 2),
  shine: () => itemIcon('firefly_jar', 1), hush: () => itemIcon('wax_stopples', 1)
};

export function teamPanel(run) {
  const longest = new Map();   // the fullest each timer has been, so its ring can empty from there

  const cards = run.team.map((m) => {
    const name = h('span', { class: 'who' });
    const tag = h('span', { class: 'tag' });
    const hp = bar('hp', { sign: 'heart', label: t('stat.hp'), cls: 'big' });
    const sanity = bar('sanity', { sign: 'mind', label: t('stat.sanity'), cls: 'big' });
    for (const at of Object.values(BALANCE.sanity.thresholds)) {
      sanity.el.querySelector('.bar').append(h('i', { class: 'notch', style: `left:${100 * (at - m.thresholdShift) / MAX}%` }));
    }
    const buffs = h('span', { class: 'buffs' });
    const el = h('div', { class: 'member' },
      h('div', { class: 'face' }, portrait(m.species, 48)),
      h('div', { class: 'member-body' }, h('div', { class: 'member-top' }, name, tag, buffs), hp.el, sanity.el));
    return { el, name, tag, hp, sanity, buffs };
  });
  const bench = h('div', { class: 'bench' });
  const el = h('div', { class: 'team' }, bench);

  const update = () => {
    run.team.forEach((m, i) => {
      const c = cards[i];
      const active = i === run.active;
      const level = stageLevel(m.sanity, m.thresholdShift);
      c.el.className = 'member mind-' + level + (active ? ' active' : '') + (m.fainted ? ' fainted' : '')
        + (!m.fainted && m.hp <= m.maxHp * BALANCE.visual.lowShare ? ' hurt' : '');
      c.name.textContent = memberLabel(m);
      c.tag.textContent = m.fainted ? t('dungeon.fainted') : level ? t('sanity.state.' + level) : '';
      c.hp.set(m.hp, m.maxHp);
      c.sanity.set(m.sanity, MAX);
      c.buffs.replaceChildren(...Object.entries(m.buffs).map(([stat, b]) => {
        const key = i + stat;
        longest.set(key, Math.max(b.turns, longest.get(key) || 0));
        return timer(BUFF_SIGN[stat](), b.turns, longest.get(key), t('dungeon.buff.' + stat));
      }));
      for (const stat of Object.keys(BUFF_SIGN)) if (!m.buffs[stat]) longest.delete(i + stat);
    });
    // the one on the field first, then the bench
    const waiting = cards.filter((c, i) => i !== run.active).map((c) => c.el);
    bench.replaceChildren(...(waiting.length ? [h('kbd', { title: t('controls.swap') }, 'C'), ...waiting] : []));
    if (el.firstChild !== cards[run.active].el) el.replaceChildren(cards[run.active].el, bench);
  };

  return { el, update, activeEl: () => cards[run.active].el };
}