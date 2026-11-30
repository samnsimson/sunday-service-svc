import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength, ValidateNested } from 'class-validator';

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
