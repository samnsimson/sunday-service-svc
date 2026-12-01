import { ApiProperty } from '@nestjs/swagger';
import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsUUID } from 'class-validator';

export class ReorderPointsDto {
    @ApiProperty({ type: [String], format: 'uuid', description: 'Every point id of the sermon, in the new order' })
    @IsArray()
    @ArrayMinSize(1)
    @ArrayMaxSize(100)
    @ArrayUnique()
    @IsUUID('all', { each: true })
    ids: string[];
}
