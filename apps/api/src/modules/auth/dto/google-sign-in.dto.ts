import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class GoogleSignInDto {
    @ApiProperty({ description: 'Google ID token from the native sign-in SDK', maxLength: 8192 })
    @IsString()
    @IsNotEmpty()
    @MaxLength(8192)
    idToken: string;
}
