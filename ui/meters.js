// Ways to show an amount without writing a number. Screen readers still get a label (and the value
// of a meter); nothing here puts digits on the screen, except itemRow's counts.

import { h } from './dom.js';
import { t } from '../core/i18n.js';
import { BALANCE } from '../data/balance.js';
import { icon, itemIcon } from './icon.js';
import { milestonesReached } from '../systems/growth.js';
import { PASSIVE_IDS } from '../data/growth.js';

const V = BALANCE.visual;
const picture = (cls, label, ...children) => h('span', { class: cls, role: 'img', 'aria-label': label, title: label }, ...children);

// A bar with its sign in front: kind = 'hp' | 'sanity' | 'power' | 'guard' | 'xp' | 'rank' | 'room'.
export function bar(kind, { sign = null, label = '', cls = '' } = {}) {
  const fill = h('div', { class: 'fill ' + kind });
  const track = h('div', { class: 'bar', role: 'meter', 'aria-label': label, 'aria-valuemin': '0' }, fill);
  const el = h('div', { class: 'meter ' + cls }, sign ? icon(sign, cls.includes('big') ? 2 : 1) : null, track);
  return {
    el,
    set(cur, max) {
      const share = max > 0 ? Math.max(0, Math.min(1, cur / max)) : 0;
      fill.style.width = share * 100 + '%';
      fill.classList.toggle('low', (kind === 'hp' || kind === 'sanity') && share > 0 && share <= V.lowShare);
      track.setAttribute('aria-valuenow', String(Math.round(cur)));
      track.setAttribute('aria-valuemax', String(Math.round(max)));
      return this;
    }
  };
}

// One mark for every use: lit while it is still there.
export function ticks(cur, max) {
  return h('span', { class: 'ticks' + (cur > 0 && cur <= max * V.lowShare ? ' low' : ''), role: 'meter', 'aria-label': t('stat.focus'), 'aria-valuemin': '0', 'aria-valuenow': cur, 'aria-valuemax': max },
    Array.from({ length: max }, (_, i) => h('i', { class: 'tick' + (i < cur ? '' : ' spent') })));
}

// A row of dots, such as the floors of a dungeon. `at` is how many are lit; the last lit one is "here".
export const dots = (at, total, label) => picture('dots', label, Array.from({ length: total }, (_, i) =>
  h('i', { class: 'pip' + (i < at ? ' lit' : '') + (i === at - 1 ? ' here' : '') })));

// The same sign repeated (skill points, costs).
export function signs(id, count, label, scale = 1) {
  const shown = Math.min(count, V.maxSigns);
  return picture('signs', label, Array.from({ length: shown }, () => icon(id, scale)), count > shown ? '…' : null);
}

// How hard a move hits: 0 (no damage) to 3 (heavy). Multi-hit counts its average number of hits.
export function strengthOf(category, power) {
  if (category === 'status') return 0;
  const whole = category === 'multi' ? power * BALANCE.moveRules.multiAverage : power;
  return V.strengthSteps.filter((step) => whole >= step).length;
}

// A sign inside a ring that empties as its time runs out, and pulses near the end.
export function timer(node, left, full, label) {
  const share = Math.max(0, Math.min(1, left / full));
  return h('span', { class: 'timer' + (left <= V.endingTurns ? ' ending' : ''), role: 'img', 'aria-label': label, title: label, style: `--left:${Math.round(share * 360)}deg` }, node);
}

// A companion's strengths as three bars.
export function statBars({ maxHp, power, guard }) {
  const one = (kind, sign, value, max) => bar(kind, { sign, label: t('stat.' + kind), cls: 'big' }).set(value, max).el;
  return h('div', { class: 'stat-bars' },
    one('hp', 'heart', maxHp, V.statMax.hp), one('power', 'sword', power, V.statMax.power), one('guard', 'shield', guard, V.statMax.guard));
}

// Rank: a star for each milestone ever reached, and a bar toward the next one.
export function rankMeter({ rank, bestRank }) {
  const every = BALANCE.growth.passiveEvery;
  const stars = Math.min(PASSIVE_IDS.length, milestonesReached(bestRank));
  const progress = stars >= PASSIVE_IDS.length ? every : Math.max(0, rank - stars * every);
  return h('div', { class: 'rank-meter' }, h('span', { class: 'note' }, t('stat.rank')),
    picture('signs', t('stat.rank'), PASSIVE_IDS.map((_, i) => h('span', { class: i < stars ? 'won' : 'unwon' }, icon('star', 2)))),
    bar('rank', { label: t('stat.rank') }).set(progress, every).el);
}

// Item pictures in a row. Quantities stay as numbers: they matter exactly.
export function itemRow(entries) {
  if (!entries.length) return h('span', { class: 'note' }, t('prep.emptyList'));
  return h('span', { class: 'item-row' }, entries.map(({ id, qty }) => h('span', { class: 'item-chip', title: t('item.' + id) },
    h('span', { class: 'sr-only' }, t('item.' + id) + ' '), itemIcon(id, 2), qty > 1 ? h('b', {}, t('common.count', { n: qty })) : null)));
}

export const coins = (text) => h('span', { class: 'coins' }, icon('coin', 2), text);

// The focused item: picture, name, and what it does in a few words.
export function itemDetail() {
  const el = h('div', { class: 'item-detail' });
  return {
    el,
    show(id) {
      el.replaceChildren(...(id ? [itemIcon(id, 4), h('div', {}, h('strong', {}, t('item.' + id)), h('p', {}, t('itemdesc.' + id)))] : []));
    }
  };
}