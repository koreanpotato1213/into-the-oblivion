// Waylight Square layout (tile coordinates, 20x14). Buildings are solid; stand next to one and press Enter.
// One street runs up the middle: your Lantern House at the bottom (you start at its door), the way down
// (Enter Dungeon) at the top. Item places are on the left, quests and training on the right.

export const TOWN = Object.freeze({
  // The townsfolk stand beside their places (they are solid; stand next to one and press Enter to talk).
  npcs: Object.freeze([
    { id: 'maud', x: 11, y: 1 },     // Enter Dungeon
    { id: 'odile', x: 2, y: 3 },     // the Storehouse
    { id: 'bram', x: 2, y: 7 },      // the Item Shop
    { id: 'isolde', x: 15, y: 8 },   // the Quest Board
    { id: 'corwen', x: 16, y: 3 }    // the Training Yard
  ]),
  cols: 20,
  rows: 14,
  start: { x: 9, y: 11 },
  // sign: the picture on its name sign (data/icons.js)
  counters: Object.freeze([
    { id: 'gate', labelKey: 'town.gate', sign: 'down', x: 9, y: 1, w: 2, h: 1 },
    { id: 'storage', labelKey: 'town.storage', sign: 'bag', x: 3, y: 3, w: 2, h: 1 },
    { id: 'shop', labelKey: 'town.shop', sign: 'coin', x: 3, y: 7, w: 2, h: 1 },
    { id: 'trainer', labelKey: 'town.trainer', sign: 'sword', x: 14, y: 3, w: 2, h: 1 },
    { id: 'jobboard', labelKey: 'town.jobBoard', sign: 'star', x: 13, y: 8, w: 2, h: 1 },
    { id: 'home', labelKey: 'town.home', sign: 'heart', x: 9, y: 10, w: 2, h: 1 }
  ])
});
