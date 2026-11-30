import { Body, Controller, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common';
import { ApiAcceptedResponse, ApiBearerAuth, ApiBody, ApiDefaultResponse, ApiNoContentResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { ErrorResponseDto } from '@app/core';
import { CurrentUser } from '../decorators/current-user.decorator.js';
import { OtpStartThrottle } from '../decorators/otp-start-throttle.decorator.js';
import { Public } from '../decorators/public.decorator.js';
import { AppleSignInDto, EmailStartDto, EmailVerifyDto, GoogleSignInDto, RefreshTokenDto, SessionDto } from '../dto/index.js';
import { AppleAuthGuard, EmailOtpAuthGuard, GoogleAuthGuard } from '../guards/sign-in.guards.js';
import { AuthService } from '../services/auth.service.js';
import { OtpService } from '../services/otp.service.js';
import { type AuthUser, clientContext } from '../types/auth.types.js';

@ApiTags('auth')
@ApiDefaultResponse({ description: 'Error', type: ErrorResponseDto })
@Controller('auth')
export class AuthController {
    constructor(
        private readonly auth: AuthService,
        private readonly otp: OtpService,
    ) {}

    @Public()
    @UseGuards(AppleAuthGuard)
    @Post('apple')
    @HttpCode(HttpStatus.OK)
    @ApiBody({ type: AppleSignInDto })
    @ApiOkResponse({ type: SessionDto })
    apple(@CurrentUser() session: SessionDto): SessionDto {
        return session;
    }

    @Public()
    @UseGuards(GoogleAuthGuard)
    @Post('google')
    @HttpCode(HttpStatus.OK)
    @ApiBody({ type: GoogleSignInDto })
    @ApiOkResponse({ type: SessionDto })
    google(@CurrentUser() session: SessionDto): SessionDto {
        return session;
    }

    @Public()
    @OtpStartThrottle()
    @Post('email/start')
    @HttpCode(HttpStatus.ACCEPTED)
    @ApiAcceptedResponse({ description: 'A code was sent if the address can receive mail' })
    async emailStart(@Body() body: EmailStartDto, @Req() req: Request): Promise<void> {
        await this.otp.start(body.email, clientContext(req).ip);
    }

    @Public()
    @UseGuards(EmailOtpAuthGuard)
    @Post('email/verify')
    @HttpCode(HttpStatus.OK)
    @ApiBody({ type: EmailVerifyDto })
    @ApiOkResponse({ type: SessionDto })
    emailVerify(@CurrentUser() session: SessionDto): SessionDto {
        return session;
    }

    @Public()
    @Post('refresh')
    @HttpCode(HttpStatus.OK)
    @ApiOkResponse({ type: SessionDto })
    refresh(@Body() body: RefreshTokenDto, @Req() req: Request): Promise<SessionDto> {
        return this.auth.refresh(body.refreshToken, clientContext(req));
    }

    @ApiBearerAuth()
    @Post('logout')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiNoContentResponse()
    logout(@CurrentUser() user: AuthUser, @Body() body: RefreshTokenDto): Promise<void> {
        return this.auth.logout(user.id, body.refreshToken);
    }

    @ApiBearerAuth()
    @Post('logout-all')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiNoContentResponse()
    logoutAll(@CurrentUser() user: AuthUser): Promise<void> {
        return this.auth.logoutAll(user.id);
    }
}
