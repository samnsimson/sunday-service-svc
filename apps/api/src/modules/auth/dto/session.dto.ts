import { ApiProperty } from '@nestjs/swagger';
import { UserDto } from '../../users/dto/user.dto.js';

export class SessionDto {
    @ApiProperty({ description: 'Bearer token for the API, valid for 15 minutes' })
    accessToken: string;

    @ApiProperty({ format: 'date-time' })
    accessTokenExpiresAt: string;

    @ApiProperty({ description: 'Opaque; send to /auth/refresh. Rotated on every use.' })
    refreshToken: string;

    @ApiProperty({ type: () => UserDto })
    user: UserDto;

    @ApiProperty()
    isNewUser: boolean;
}
