// Item category colours and shapes: the ONE source used by every menu (as a coloured shape
// next to the item name) and by the dungeon canvas (item icons on the floor).
// Colour is never the only cue: each category also has its own shape.

import { ITEM_BY_ID } from './items.js';

export const CATEGORY_STYLE = Object.freeze({
  healing:   Object.freeze({ color: '#ff8fa3', shape: 'plus' }),
  focus:     Object.freeze({ color: '#6cc6ff', shape: 'diamond' }),
  revive:    Object.freeze({ color: '#ffe08a', shape: 'square' }),
  sanity:    Object.freeze({ color: '#c4a8ff', shape: 'ring' }),
  ward:      Object.freeze({ color: '#8fe0a8', shape: 'star' }),
  tactical:  Object.freeze({ color: '#ff9f68', shape: 'triangle' }),
  valuables: Object.freeze({ color: '#f2d36b', shape: 'hexagon' })
});

// Style for an item id (undefined for unknown ids).
export function styleOfItem(itemId) {
  const item = ITEM_BY_ID[itemId];
  return item ? CATEGORY_STYLE[item.category] : undefined;
}