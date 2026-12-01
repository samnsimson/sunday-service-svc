import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsInt, Max, Min } from 'class-validator';
import { CHUNK_CONTENT_TYPES } from '../constants/chunk-content-types.constant.js';
import { MAX_CHUNK_BYTES } from '../constants/max-chunk-bytes.constant.js';

export class PresignChunkDto {
    @ApiProperty({ minimum: 0, maximum: 999, description: '0-based chunk number; re-sending an index replaces that chunk' })
    @IsInt()
    @Min(0)
    @Max(999)
    index: number;

    @ApiProperty({ enum: CHUNK_CONTENT_TYPES })
    @IsIn(CHUNK_CONTENT_TYPES)
    contentType: (typeof CHUNK_CONTENT_TYPES)[number];

    @ApiProperty({ minimum: 1, maximum: MAX_CHUNK_BYTES })
    @IsInt()
    @Min(1)
    @Max(MAX_CHUNK_BYTES)
    sizeBytes: number;
}
