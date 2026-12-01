import type { PIPELINE_STEPS } from '../constants/pipeline-steps.constant.js';

export type PipelineStep = (typeof PIPELINE_STEPS)[number];
