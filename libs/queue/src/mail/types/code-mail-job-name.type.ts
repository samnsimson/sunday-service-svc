import type { MailJob } from '../enums/mail-job.enum.js';

export type CodeMailJobName = Exclude<MailJob, typeof MailJob.WELCOME>;
