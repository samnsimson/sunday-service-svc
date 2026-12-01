import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class AppleFullNameDto {
    @ApiPropertyOptional({ type: String, nullable: true, maxLength: 100 })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    givenName?: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, maxLength: 100 })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    familyName?: string | null;
}
