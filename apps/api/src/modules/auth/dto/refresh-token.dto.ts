import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';

export class RefreshTokenDto {
    @ApiProperty({ description: 'Opaque refresh token from the last sign-in or refresh', minLength: 20, maxLength: 200 })
    @IsString()
    @Length(20, 200)
    refreshToken: string;
}
