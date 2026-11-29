// The shown name of a companion: the name you gave it, or its species name (numbered for copies).

import { t } from '../core/i18n.js';
import { labelFor, copyNumber } from '../systems/roster.js';

export const memberLabel = (member) => labelFor(member, t('species.' + member.species));
export const rosterLabel = (roster, m) => memberLabel({ species: m.species, name: m.name, number: copyNumber(roster, m.id) });