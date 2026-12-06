// Suspend save: turns a dungeon run into plain data and back. No DOM.
// A restored run must behave exactly like the original (tests/run.mjs checks this).

import { Rng } from '../core/rng.js';

export const SUSPEND_VERSION = 9;   // raised whenever a saved run's shape changes

const toBits = (arr) => Array.from(arr).join('');
const fromBits = (str) => Uint8Array.from(str, (ch) => Number(ch));
const copy = (v) => JSON.parse(JSON.stringify(v));

export function serializeRun(run) {
  // cfg is rebuilt from the dungeon's data; events are momentary UI feedback.
  const { cfg, rng, map, seen, visible, events, ...plain } = run;
  return {
    v: SUSPEND_VERSION,
    ...copy(plain),
    rng: { seedStr: rng.seedStr, s: rng.s },
    map: { ...copy({ ...map, tiles: null }), tiles: toBits(map.tiles) },
    seen: toBits(seen),
    visible: toBits(visible)
  };
}

// Throws if the data is not a usable run.
export function deserializeRun(data, { cfgFor }) {
  const ok = data && data.v === SUSPEND_VERSION && Array.isArray(data.team) && data.team.length > 0 && !!data.team[data.active] && !!data.phantoms && !!data.wards && data.map && data.player && data.inventory && data.rng
    && typeof data.map.tiles === 'string' && data.map.tiles.length === data.map.w * data.map.h
    && typeof data.seen === 'string' && data.seen.length === data.map.tiles.length
    && Array.isArray(data.inventory.satchel) && Array.isArray(data.enemies) && Array.isArray(data.items);
  if (!ok || !Array.isArray(data.traps) || !Array.isArray(data.dark) || !Array.isArray(data.recruits) || !Array.isArray(data.passives) || !Array.isArray(data.recruitable) || !Array.isArray(data.defeated)) throw new Error('suspend: not a valid saved run');
  const cfg = cfgFor(data.dungeon);   // throws for an unknown dungeon
  const { v, rng, map, seen, visible, ...plain } = copy(data);
  const restored = new Rng(rng.seedStr);
  restored.s = rng.s;
  return {
    ...plain,
    cfg,
    rng: restored,
    map: { ...map, tiles: fromBits(map.tiles) },
    seen: fromBits(seen),
    visible: fromBits(visible),
    events: []
  };
}