// The words for a skill-tree node.

import { t } from '../core/i18n.js';
import { BALANCE } from '../data/balance.js';
import { MOVE_LIST } from '../data/moves.js';

const T = BALANCE.growth.tree;

export function nodeText(species, branch, tier) {
  const own = MOVE_LIST.filter((m) => m.species === species).map((m) => t('move.' + m.id));
  if (branch === 'moves') {
    if (tier === 1) return t('tree.moves.1', { move: own[0], n: T.firstMovePower });
    if (tier === 2) return t('tree.moves.2', { move: own[1], n: T.secondMoveFocus });
    return t('sig.' + species);
  }
  const numbers = { stats: [T.hp, T.power, T.guard], mind: [T.nerve, T.thresholdShift, 0] };
  return t(`tree.${branch}.${tier}`, { n: numbers[branch][tier - 1] });
}