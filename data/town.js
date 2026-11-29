// Waylight Square layout (tile coordinates, 20x14). Counters are solid; stand next to one and press Enter.
// The Lantern House rug is where you start (it gains its roster screen with the tag team).

export const TOWN = Object.freeze({
  cols: 20,
  rows: 14,
  home: { x: 1, y: 11, w: 3, h: 2 },     // walkable area; the player starts on `start`
  start: { x: 2, y: 12 },
  counters: Object.freeze([
    { id: 'storage', labelKey: 'town.storage', x: 3, y: 3, w: 2, h: 1, color: '#b0814a' },
    { id: 'shop', labelKey: 'town.shop', x: 15, y: 3, w: 2, h: 1, color: '#4a7fb0' },
    { id: 'jobboard', labelKey: 'town.jobBoard', x: 9, y: 7, w: 2, h: 1, color: '#5aa06a' },
    { id: 'gate', labelKey: 'town.gate', x: 9, y: 1, w: 2, h: 1, color: '#8a6ac0' }
  ])
});