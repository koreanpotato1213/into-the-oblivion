// The words for a skill-tree node.

import { t } from '../core/i18n.js';
import { MOVE_LIST } from '../data/moves.js';

export function nodeText(species, branch, tier) {
  const own = MOVE_LIST.filter((m) => m.species === species).map((m) => t('move.' + m.id));
  if (branch === 'moves') {
    if (tier === 1) return t('tree.moves.1', { move: own[0] });
    if (tier === 2) return t('tree.moves.2', { move: own[1] });
    return t('sig.' + species);
  }
  return t(`tree.${branch}.${tier}`);
}