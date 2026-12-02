import { Body, Controller, HttpStatus, Post, Req } from '@nestjs/common';
import { ApiDefaultResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { OtpPurpose } from '@app/contracts';
import { ErrorResponseDto } from '@app/core';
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
import { ApiEndpoint } from '../../../common/decorators/api-endpoint.decorator.js';
import { MessageDto } from '../../../common/dto/message.dto.js';
import { CurrentUser } from '../decorators/current-user.decorator.js';
import { AppleAuthGuard } from '../guards/apple-auth.guard.js';
import { EmailOtpAuthGuard } from '../guards/email-otp-auth.guard.js';
import { GoogleAuthGuard } from '../guards/google-auth.guard.js';
import { PasswordAuthGuard } from '../guards/password-auth.guard.js';
import { AuthService } from '../services/auth.service.js';
import { OtpService } from '../services/otp.service.js';
import { PasswordAuthService } from '../services/password-auth.service.js';
import type { AuthUser } from '../types/auth-user.type.js';
import { AuthUtils } from '../utils/auth.util.js';

@ApiTags('auth')
@ApiDefaultResponse({ description: 'Error', type: ErrorResponseDto })
@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly otpService: OtpService,
        private readonly passwordService: PasswordAuthService,
    ) {}

    @Post('apple')
    @ApiEndpoint({ public: true, guards: [AppleAuthGuard], body: AppleSignInDto, response: SessionDto })
    apple(@CurrentUser() session: SessionDto): SessionDto {
        return session;
    }

    @Post('google')
    @ApiEndpoint({ public: true, guards: [GoogleAuthGuard], body: GoogleSignInDto, response: SessionDto })
    google(@CurrentUser() session: SessionDto): SessionDto {
        return session;
    }

    @Post('email/start')
    @ApiEndpoint({ public: true, throttle: 'otpStart', status: HttpStatus.ACCEPTED, response: MessageDto })
    async emailStart(@Body() body: EmailStartDto, @Req() req: Request): Promise<MessageDto> {
        await this.otpService.send(OtpPurpose.SIGN_IN, body.email, AuthUtils.clientContext(req).ip);
        return { message: 'We sent a sign-in code to your email.' };
    }

    @Post('email/verify')
    @ApiEndpoint({ public: true, guards: [EmailOtpAuthGuard], body: EmailVerifyDto, response: SessionDto })
    emailVerify(@CurrentUser() session: SessionDto): SessionDto {
        return session;
    }

    @Post('password/sign-up')
    @ApiEndpoint({ public: true, throttle: 'otpStart', status: HttpStatus.ACCEPTED, response: MessageDto })
    async passwordSignUp(@Body() body: PasswordSignUpDto, @Req() req: Request): Promise<MessageDto> {
        await this.passwordService.signUp(body.email, body.password, body.displayName ?? null, AuthUtils.clientContext(req).ip);
        return { message: 'Check your email for a verification code to finish signing up.' };
    }

    @Post('password/verify-email')
    @ApiEndpoint({ public: true, response: SessionDto })
    passwordVerifyEmail(@Body() body: VerifyEmailDto, @Req() req: Request): Promise<SessionDto> {
        return this.passwordService.verifyEmail(body.email, body.code, body.password, AuthUtils.clientContext(req));
    }

    @Post('password/resend-verification')
    @ApiEndpoint({ public: true, throttle: 'otpStart', status: HttpStatus.ACCEPTED, response: MessageDto })
    async passwordResendVerification(@Body() body: ResendVerificationDto, @Req() req: Request): Promise<MessageDto> {
        await this.passwordService.resendVerification(body.email, AuthUtils.clientContext(req).ip);
        return { message: 'If that email is waiting to be verified, we sent a new verification code to it.' };
    }

    @Post('password/sign-in')
    @ApiEndpoint({ public: true, throttle: 'passwordSignIn', guards: [PasswordAuthGuard], body: PasswordSignInDto, response: SessionDto })
    passwordSignIn(@CurrentUser() session: SessionDto): SessionDto {
        return session;
    }

    @Post('password/forgot')
    @ApiEndpoint({ public: true, throttle: 'otpStart', status: HttpStatus.ACCEPTED, response: MessageDto })
    async passwordForgot(@Body() body: ForgotPasswordDto, @Req() req: Request): Promise<MessageDto> {
        await this.passwordService.forgotPassword(body.email, AuthUtils.clientContext(req).ip);
        return { message: 'If an account exists for that email, we sent a password reset code to it.' };
    }

    @Post('password/reset')
    @ApiEndpoint({ public: true, status: HttpStatus.NO_CONTENT })
    passwordReset(@Body() body: ResetPasswordDto): Promise<void> {
        return this.passwordService.resetPassword(body.email, body.code, body.password);
    }

    @Post('refresh')
    @ApiEndpoint({ public: true, response: SessionDto })
    refresh(@Body() body: RefreshTokenDto, @Req() req: Request): Promise<SessionDto> {
        return this.authService.refresh(body.refreshToken, AuthUtils.clientContext(req));
    }

    @Post('logout')
    @ApiEndpoint({ status: HttpStatus.NO_CONTENT })
    logout(@CurrentUser() user: AuthUser, @Body() body: RefreshTokenDto): Promise<void> {
        return this.authService.logout(user.id, body.refreshToken);
    }

    @Post('logout-all')
    @ApiEndpoint({ status: HttpStatus.NO_CONTENT })
    logoutAll(@CurrentUser() user: AuthUser): Promise<void> {
        return this.authService.logoutAll(user.id);
    }
}
