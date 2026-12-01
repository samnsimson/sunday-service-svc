import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsOptional, IsString, MaxLength, MinLength, ValidateIf } from 'class-validator';
import { Translation } from '@app/contracts';
import { Trim } from '../../../common/decorators/trim.decorator.js';

const isSent = (_: object, value: unknown) => value !== undefined;

export class UpdateMeDto {
    @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 80, description: 'Shown in the app; null clears it' })
    @Trim()
    @IsOptional()
    @IsString()
    @MinLength(1)
    @MaxLength(80)
    displayName?: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 120 })
    @Trim()
    @IsOptional()
    @IsString()
    @MinLength(1)
    @MaxLength(120)
    church?: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, minLength: 1, maxLength: 120 })
    @Trim()
    @IsOptional()
    @IsString()
    @MinLength(1)
    @MaxLength(120)
    defaultPreacher?: string | null;

    @ApiPropertyOptional({ enum: Object.values(Translation), enumName: 'Translation' })
    @ValidateIf(isSent)
    @IsIn(Object.values(Translation))
    translation?: Translation;

    @ApiPropertyOptional()
    @ValidateIf(isSent)
    @IsBoolean()
    deleteAudioAfterReady?: boolean;
}
