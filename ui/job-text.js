// The words for a job: the story job's written title, or a generated one.

import { t } from '../core/i18n.js';
import { STORY_JOBS } from '../data/story.js';
import { pick } from './story-lines.js';

export const jobTitle = (job) => (job.story ? pick(STORY_JOBS[job.act - 1].title) : t('job.title.' + job.type, {
  who: t('species.' + job.requester),
  keepsake: job.keepsake ? t('keepsake.' + job.keepsake) : '',
  quarry: job.quarry ? t('species.' + job.quarry) : ''
}));