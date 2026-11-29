// What "Continue" does with the saved game (rules in systems/save.js).

import { applySave, state } from '../core/state.js';
import { readSave, writeSave } from '../core/save-slot.js';
import { loadPlan, applyLostRun, consumeSuspend } from '../systems/save.js';
import { deserializeRun } from '../systems/suspend.js';
import { dungeonConfig } from '../data/dungeons.js';
import { toast } from './persist.js';
import { t } from '../core/i18n.js';

export function continueGame(scenes) {
  const data = readSave();
  const plan = loadPlan(data);
  if (!plan) return false;

  if (plan === 'resume') {
    let run = null;
    try { run = deserializeRun(data.suspend, { cfgFor: dungeonConfig }); } catch (e) { run = null; }
    if (run) {
      applySave(data);
      if (!writeSave(consumeSuspend(data))) toast(t('save.failed'));   // used up as soon as it is loaded
      scenes.go('dungeon', { run });
      return true;
    }
  }

  if (plan === 'town' || plan === 'starter') {
    applySave(data);
    scenes.go(plan);
    return true;
  }

  // an abandoned (or unreadable) run counts as failed
  const result = applyLostRun(data);
  if (!writeSave(result.save)) toast(t('save.failed'));
  applySave(result.save);
  state.lostRun = result.lost;
  if (result.lost.failedJob) scenes.go('taken', { job: result.lost.failedJob, next: 'lost' });
  else scenes.go('lost');
  return true;
}