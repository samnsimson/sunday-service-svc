import type { PIPELINE_STEPS } from '../constants/sermon.constant.js';

export type PipelineStep = (typeof PIPELINE_STEPS)[number];
