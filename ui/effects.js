// What just happened, shown on the map instead of as numbers: bursts sized by how hard a hit was,
// streaks from whoever attacked, rising sparks for healing, Focus and calm, puffs for illusions.
// It compares the run before and after an action and never changes it.

import { BALANCE } from '../data/balance.js';
import { reducedMotion } from './feedback.js';

const V = BALANCE.visual;
const sum = (o) => Object.values(o || {}).reduce((a, b) => a + b, 0);

export function snapshotRun(run) {
  const foes = new Map();
  for (const e of run.enemies) foes.set('e' + e.id, { x: e.x, y: e.y, hp: e.hp, maxHp: e.maxHp, focus: sum(e.focus) });
  for (const e of run.phantoms.enemies) foes.set('p' + e.id, { x: e.x, y: e.y, illusion: true });
  return {
    floor: run.floor, active: run.active, x: run.player.x, y: run.player.y, foes,
    team: run.team.map((m) => ({ hp: m.hp, maxHp: m.maxHp, sanity: m.sanity, focus: sum(m.focus) }))
  };
}

// -> [{ kind, x, y, size, from? }] in tile coordinates
export function changesSince(before, run) {
  if (before.floor !== run.floor) return [];
  const out = [];
  const me = { x: run.player.x, y: run.player.y };
  const now = snapshotRun(run);
  const inSight = (p) => run.visible[p.y * run.map.w + p.x] === 1;

  for (const [key, was] of before.foes) {
    const is = now.foes.get(key);
    if (!is) { if (inSight(was)) out.push({ kind: was.illusion ? 'poof' : 'beaten', x: was.x, y: was.y, size: 1 }); continue; }
    if (is.hp < was.hp && inSight(is)) out.push({ kind: 'hit', x: is.x, y: is.y, size: (was.hp - is.hp) / is.maxHp });
  }

  const was = before.team[before.active], is = now.team[before.active];
  if (is.hp < was.hp) {
    out.push({ kind: 'hurt', ...me, size: (was.hp - is.hp) / is.maxHp });
    for (const [key, foe] of now.foes) {
      const old = before.foes.get(key);
      // never give away an attacker you cannot see
      if (old && foe.focus < old.focus && inSight(foe)) out.push({ kind: 'streak', ...me, size: 1, from: { x: foe.x, y: foe.y } });
    }
  } else if (is.hp > was.hp) out.push({ kind: 'heal', ...me, size: 1 });
  if (is.sanity - was.sanity >= V.sanityShown) out.push({ kind: 'calm', ...me, size: 1 });
  else if (was.sanity - is.sanity >= V.sanityShown) out.push({ kind: 'dread', ...me, size: 1 });
  if (is.focus > was.focus) out.push({ kind: 'focus', ...me, size: 1 });
  if (before.active !== run.active) out.push({ kind: 'swap', ...me, size: 1 });
  return out;
}

const RISING = { heal: '#7bf0a0', focus: '#6cc6ff', calm: '#c4a8ff' };

function drawOne(g, fx, k, T) {
  const cx = fx.x * T + T / 2, cy = fx.y * T + T / 2;
  const fade = 1 - k;
  g.globalAlpha = Math.max(0, fade);
  if (fx.kind === 'hit' || fx.kind === 'hurt') {
    // more and longer spikes for a harder hit
    const force = Math.min(1, 0.25 + fx.size * 1.6);
    const spikes = 5 + Math.round(force * 7), far = 12 + force * 30;
    g.strokeStyle = fx.kind === 'hit' ? '#fff3c4' : '#ff5a4a';
    g.lineWidth = 2 + force * 3;
    g.beginPath();
    for (let i = 0; i < spikes; i++) {
      const a = (i / spikes) * Math.PI * 2 + fx.x + fx.y;
      const r0 = far * (0.25 + k * 0.5), r1 = far * (0.55 + k * 0.6);
      g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    }
    g.stroke();
  } else if (fx.kind === 'streak') {
    g.strokeStyle = '#ff7a5c'; g.lineWidth = 5 * fade + 1;
    g.beginPath(); g.moveTo(fx.from.x * T + T / 2, fx.from.y * T + T / 2); g.lineTo(cx, cy); g.stroke();
  } else if (RISING[fx.kind]) {
    g.fillStyle = RISING[fx.kind];
    for (let i = 0; i < 7; i++) {
      const x = cx + Math.sin(i * 2.4) * 20, y = cy + 18 - k * (26 + i * 5) - i * 2;
      g.fillRect(x - 2, y - 6, 4, 12); g.fillRect(x - 6, y - 2, 12, 4);
    }
  } else if (fx.kind === 'poof') {
    g.fillStyle = '#b9b2d0';
    for (let i = 0; i < 6; i++) { const a = i * 1.05; g.beginPath(); g.arc(cx + Math.cos(a) * (6 + k * 20), cy + Math.sin(a) * (6 + k * 20), 8 * fade, 0, Math.PI * 2); g.fill(); }
  } else {
    // rings: a beaten foe bursts outward, a swap glows, dread closes in
    const r = fx.kind === 'dread' ? T * (1.1 - k * 0.8) : T * (0.3 + k * 0.7);
    g.strokeStyle = { beaten: '#ffd76a', swap: '#ffc65c', dread: '#8a4fd0' }[fx.kind];
    g.lineWidth = 5 * fade + 1;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
  }
  g.globalAlpha = 1;
}

export function createEffects() {
  let list = [];
  return {
    list: () => list,
    add(changes, now) { for (const c of changes) list.push({ ...c, since: now }); },
    draw(g, now, T) {
      list = list.filter((fx) => now - fx.since < V.effectMs);
      // with reduced motion the same signs appear, but stand still
      for (const fx of list) drawOne(g, fx, reducedMotion() ? 0.3 : (now - fx.since) / V.effectMs, T);
    }
  };
}

// The edges of the screen: red when the companion on the field is badly hurt, violet as its mind slips.
export function drawEdges(g, w, h, { danger, unease }, now) {
  const glow = (rgb, strength) => {
    const edge = g.createRadialGradient(w / 2, h / 2, h * 0.58, w / 2, h / 2, h * 0.98);
    edge.addColorStop(0, `rgba(${rgb}, 0)`);
    edge.addColorStop(1, `rgba(${rgb}, ${strength})`);
    g.fillStyle = edge;
    g.fillRect(0, 0, w, h);
  };
  if (unease > 0) glow('96, 50, 160', Math.min(0.6, unease * 0.15));
  if (danger) glow('200, 30, 40', reducedMotion() ? 0.4 : 0.36 + 0.12 * Math.sin(now / 320));
}