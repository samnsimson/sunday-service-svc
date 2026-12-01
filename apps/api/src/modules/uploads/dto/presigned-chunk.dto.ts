import { ApiProperty } from '@nestjs/swagger';

export class PresignedChunkDto {
    @ApiProperty({ description: 'PUT the chunk bytes here' })
    uploadUrl: string;

    @ApiProperty({ enum: ['PUT'] })
    method: 'PUT';

    @ApiProperty({ type: 'object', additionalProperties: { type: 'string' }, description: 'Send these headers exactly' })
    headers: Record<string, string>;

    @ApiProperty({ format: 'date-time' })
    expiresAt: string;
}
