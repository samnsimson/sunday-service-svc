import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength, ValidateNested } from 'class-validator';
import { AppleFullNameDto } from './apple-full-name.dto.js';

export class AppleSignInDto {
    @ApiProperty({ description: 'From expo-apple-authentication', maxLength: 8192 })
    @IsString()
    @IsNotEmpty()
    @MaxLength(8192)
    identityToken: string;

    @ApiPropertyOptional({ description: 'The nonce before hashing; checked against the token', maxLength: 256 })
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @MaxLength(256)
    rawNonce?: string;

    @ApiPropertyOptional({ type: () => AppleFullNameDto, description: 'Apple only sends it on the first sign-in' })
    @IsOptional()
    @ValidateNested()
    @Type(() => AppleFullNameDto)
    fullName?: AppleFullNameDto;
}
