import { Body, Controller, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common';
import { ApiAcceptedResponse, ApiBearerAuth, ApiBody, ApiDefaultResponse, ApiNoContentResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { OtpPurpose } from '@app/contracts';
import { ErrorResponseDto } from '@app/core';
import { CurrentUser } from '../decorators/current-user.decorator.js';
import { OtpStartThrottle, PasswordSignInThrottle } from '../decorators/otp-start-throttle.decorator.js';
import { Public } from '../decorators/public.decorator.js';
import {
    AppleSignInDto,
    EmailStartDto,
    EmailVerifyDto,
    ForgotPasswordDto,
    GoogleSignInDto,
    PasswordSignInDto,
    PasswordSignUpDto,
    RefreshTokenDto,
    ResendVerificationDto,
    ResetPasswordDto,
    SessionDto,
    VerifyEmailDto,
} from '../dto/index.js';
import { AppleAuthGuard, EmailOtpAuthGuard, GoogleAuthGuard, PasswordAuthGuard } from '../guards/sign-in.guards.js';
import { AuthService } from '../services/auth.service.js';
import { OtpService } from '../services/otp.service.js';
import { PasswordAuthService } from '../services/password-auth.service.js';
import { type AuthUser, clientContext } from '../types/auth.types.js';

@ApiTags('auth')
@ApiDefaultResponse({ description: 'Error', type: ErrorResponseDto })
@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly otpService: OtpService,
        private readonly passwordService: PasswordAuthService,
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
        await this.otpService.send(OtpPurpose.SIGN_IN, body.email, clientContext(req).ip);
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
    @OtpStartThrottle()
    @Post('password/sign-up')
    @HttpCode(HttpStatus.ACCEPTED)
    @ApiAcceptedResponse({ description: 'A verification code was sent if the address can be registered' })
    async passwordSignUp(@Body() body: PasswordSignUpDto, @Req() req: Request): Promise<void> {
        await this.passwordService.signUp(body.email, body.password, body.displayName ?? null, clientContext(req).ip);
    }

    @Public()
    @Post('password/verify-email')
    @HttpCode(HttpStatus.OK)
    @ApiOkResponse({ type: SessionDto })
    passwordVerifyEmail(@Body() body: VerifyEmailDto, @Req() req: Request): Promise<SessionDto> {
        return this.passwordService.verifyEmail(body.email, body.code, body.password, clientContext(req));
    }

    @Public()
    @OtpStartThrottle()
    @Post('password/resend-verification')
    @HttpCode(HttpStatus.ACCEPTED)
    @ApiAcceptedResponse({ description: 'A new code was sent if the account is waiting for verification' })
    async passwordResendVerification(@Body() body: ResendVerificationDto, @Req() req: Request): Promise<void> {
        await this.passwordService.resendVerification(body.email, clientContext(req).ip);
    }

    @Public()
    @PasswordSignInThrottle()
    @UseGuards(PasswordAuthGuard)
    @Post('password/sign-in')
    @HttpCode(HttpStatus.OK)
    @ApiBody({ type: PasswordSignInDto })
    @ApiOkResponse({ type: SessionDto })
    passwordSignIn(@CurrentUser() session: SessionDto): SessionDto {
        return session;
    }

    @Public()
    @OtpStartThrottle()
    @Post('password/forgot')
    @HttpCode(HttpStatus.ACCEPTED)
    @ApiAcceptedResponse({ description: 'A reset code was sent if the address has an account' })
    async passwordForgot(@Body() body: ForgotPasswordDto, @Req() req: Request): Promise<void> {
        await this.passwordService.forgotPassword(body.email, clientContext(req).ip);
    }

    @Public()
    @Post('password/reset')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiNoContentResponse({ description: 'Password changed; every existing session is signed out' })
    passwordReset(@Body() body: ResetPasswordDto): Promise<void> {
        return this.passwordService.resetPassword(body.email, body.code, body.password);
    }

    @Public()
    @Post('refresh')
    @HttpCode(HttpStatus.OK)
    @ApiOkResponse({ type: SessionDto })
    refresh(@Body() body: RefreshTokenDto, @Req() req: Request): Promise<SessionDto> {
        return this.authService.refresh(body.refreshToken, clientContext(req));
    }

    @ApiBearerAuth()
    @Post('logout')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiNoContentResponse()
    logout(@CurrentUser() user: AuthUser, @Body() body: RefreshTokenDto): Promise<void> {
        return this.authService.logout(user.id, body.refreshToken);
    }

    @ApiBearerAuth()
    @Post('logout-all')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiNoContentResponse()
    logoutAll(@CurrentUser() user: AuthUser): Promise<void> {
        return this.authService.logoutAll(user.id);
    }
}
