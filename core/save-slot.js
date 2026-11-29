// The one save slot in localStorage. Shape and rules live in systems/save.js.

import { load, save } from './storage.js';
import { parseSave } from '../systems/save.js';

export const readSave = () => parseSave(load('save', null));
export const writeSave = (data) => save('save', JSON.stringify(data));