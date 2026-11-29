// The three dungeons: name, mood, tileset, colours, music cue, enemy pool, item pool, trap set and
// fear-event set. Numbers come from balance.js; names (ko/en) are exposed as 'place.<id>' strings
// and the mood lines are strings 'mood.<id>'. The layout is rebuilt on every entry.
// `suggest` is the kit shown on the Prep screen (counter items only block their own event).

import { BALANCE } from './balance.js';

const D = BALANCE.dungeons;

function def(id, en, ko, { tileset, palette, music, suggest }) {
  const n = D[id];
  return Object.freeze({
    id, name: Object.freeze({ en, ko }), tileset, palette: Object.freeze(palette), music,
    floors: n.floors, enemyWeights: n.enemyWeights, lootWeights: n.lootWeights, traps: n.traps, events: n.events,
    wild: Object.freeze({ ...BALANCE.dungeon.wild, ...n.wild }),   // a dungeon may soften or harden its monsters
    suggest: Object.freeze(suggest)
  });
}

export const DUNGEONS = Object.freeze([
  def('blackwater_undercroft', 'Blackwater Undercroft', '검은물 지하묘', {
    tileset: 'brick', music: 'undercroft',
    palette: { back: '#0a1418', floor: '#163038', wall: '#2f6b6a', accent: '#7df2d0' },
    suggest: ['firefly_jar', 'mending_paste', 'hearth_brew', 'home_thread']
  }),
  def('mutterstacks', 'The Mutterstacks', '웅얼 서고', {
    tileset: 'plank', music: 'mutterstacks',
    palette: { back: '#1a120c', floor: '#3d2a1c', wall: '#8a6a3f', accent: '#e5cf9a' },
    suggest: ['wax_stopples', 'keen_drop', 'keen_flask', 'hearth_brew', 'mending_paste']
  }),
  def('gloaming_carnival', 'Gloaming Carnival', '땅거미 유원지', {
    tileset: 'tent', music: 'carnival',
    palette: { back: '#120b14', floor: '#3b1f35', wall: '#a33b52', accent: '#e6b84f' },
    suggest: ['steadfast_pin', 'mending_paste', 'ember_knot', 'flashpowder_twist', 'keepsake_locket', 'home_thread']
  })
]);

export const DUNGEON_BY_ID = Object.freeze(Object.fromEntries(DUNGEONS.map((d) => [d.id, d])));
export const DEFAULT_DUNGEON = DUNGEONS[0].id;

// Everything one run in this dungeon needs: the shared rules plus the dungeon's own.
export function dungeonConfig(id) {
  const d = DUNGEON_BY_ID[id];
  if (!d) throw new Error('unknown dungeon: ' + id);
  return Object.freeze({
    ...BALANCE.dungeon, floors: d.floors, targetFloor: d.floors,
    enemyWeights: d.enemyWeights, lootWeights: d.lootWeights, traps: d.traps, events: d.events, wild: d.wild
  });
}