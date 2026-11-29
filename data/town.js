// Waylight Square layout (tile coordinates, 20x14). Counters are solid; stand next to one and press Enter.
// The Lantern House rug is where you start (your roster is there). Corwen waits at the Kindling Yard.

export const TOWN = Object.freeze({
  // The townsfolk stand beside their places (they are solid; stand next to one and press Enter to talk).
  npcs: Object.freeze([
    { id: 'maud', x: 11, y: 1 },     // the Threshold
    { id: 'odile', x: 2, y: 3 },     // the Keeping House
    { id: 'bram', x: 17, y: 3 },     // Wick and Twine
    { id: 'isolde', x: 11, y: 7 },   // the Plea Post
    { id: 'corwen', x: 17, y: 9 }    // the Kindling Yard
  ]),
  cols: 20,
  rows: 14,
  home: { x: 1, y: 11, w: 3, h: 2 },     // walkable area; the player starts on `start`
  start: { x: 2, y: 12 },
  counters: Object.freeze([
    { id: 'storage', labelKey: 'town.storage', x: 3, y: 3, w: 2, h: 1, color: '#b0814a' },
    { id: 'shop', labelKey: 'town.shop', x: 15, y: 3, w: 2, h: 1, color: '#4a7fb0' },
    { id: 'jobboard', labelKey: 'town.jobBoard', x: 9, y: 7, w: 2, h: 1, color: '#5aa06a' },
    { id: 'gate', labelKey: 'town.gate', x: 9, y: 1, w: 2, h: 1, color: '#8a6ac0' },
    { id: 'trainer', labelKey: 'town.trainer', x: 15, y: 9, w: 2, h: 1, color: '#c06a3a' }
  ])
});