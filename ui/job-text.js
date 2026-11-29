// The words for a generated job.

import { t } from '../core/i18n.js';

export const jobTitle = (job) => t('job.title.' + job.type, {
  who: t('species.' + job.requester),
  keepsake: job.keepsake ? t('keepsake.' + job.keepsake) : ''
});