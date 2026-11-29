// How far the story is. Pure: every change returns a new value.
// story = { act: 1 | 2 | 3 | 4 (4 = finished), queue: [sceneId...] (plaza scenes not shown yet) }
// One story job per act; clearing it opens the next dungeon.

import { BALANCE } from '../data/balance.js';
import { DUNGEONS } from '../data/dungeons.js';
import { SCENES } from '../data/story.js';

export const ACTS = DUNGEONS.length;
export const STORY_JOB_ID = 'story';

export const createStory = () => ({ act: 1, queue: ['welcome'] });
export const isFinished = (story) => story.act > ACTS;

// Dungeon 1 is open from the start; each cleared story job opens the next.
export const unlockedDungeons = (story) => DUNGEONS.slice(0, Math.min(story.act, ACTS)).map((d) => d.id);
export const isUnlocked = (story, dungeon) => unlockedDungeons(story).includes(dungeon);

// The story job waiting on the Plea Post, or null once the story is finished.
export function storyJob(story) {
  if (isFinished(story)) return null;
  return { id: STORY_JOB_ID, story: true, type: 'story', act: story.act, dungeon: DUNGEONS[story.act - 1].id, requester: null, keepsake: null };
}

// After a cleared story job: the next act begins and its plaza scene waits.
export function completeAct(story) {
  if (isFinished(story)) return story;
  const done = story.act;
  const scene = done < ACTS ? 'after_act' + done : 'epilogue';
  return { act: done + 1, queue: [...story.queue, scene] };
}

export const dequeueScene = (story) => ({ ...story, queue: story.queue.slice(1) });

export const isValidStory = (s) => !!s && Number.isInteger(s.act) && s.act >= 1 && s.act <= ACTS + 1
  && Array.isArray(s.queue) && s.queue.every((id) => !!SCENES[id]);

// Released companions who drop by after you come home: several separate rolls, each success brings
// a different one. Returns their ids.
export function rollVisitors(departed, rng, rules = BALANCE.visitors) {
  const waiting = departed.map((m) => m.id);
  const visiting = [];
  for (let i = 0; i < rules.rolls; i++) {
    if (rng.chance(rules.chance) && waiting.length) visiting.push(waiting.splice(rng.int(0, waiting.length - 1), 1)[0]);
  }
  return visiting.slice(0, rules.max);
}