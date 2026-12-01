import { IsIn, IsOptional, IsUUID } from 'class-validator';
import { PIPELINE_STEPS } from '../constants/pipeline-steps.constant.js';
import type { PipelineStep } from '../types/pipeline-step.type.js';

export class ProcessSermonJob {
    @IsUUID()
    sermonId: string;

    @IsOptional()
    @IsIn(PIPELINE_STEPS)
    fromStep?: PipelineStep;
}
