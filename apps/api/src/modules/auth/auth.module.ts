import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { type AppConfig, authConfig } from '@app/core';
import { MailModule } from '@app/mail';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './controllers/auth.controller.js';
import { AuthService } from './services/auth.service.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { OtpService } from './services/otp.service.js';
import { AppleStrategy } from './strategies/apple.strategy.js';
import { EmailOtpStrategy } from './strategies/email-otp.strategy.js';
import { GoogleStrategy } from './strategies/google.strategy.js';
import { JwtStrategy } from './strategies/jwt.strategy.js';
import { TokenService } from './services/token.service.js';
import { AppleIdTokenVerifier } from './verifiers/apple-id-token.verifier.js';
import { GoogleIdTokenVerifier } from './verifiers/google-id-token.verifier.js';
import { JWKS_PROVIDERS } from './verifiers/jwks.providers.js';

@Module({
    imports: [
        ConfigModule.forFeature(authConfig),
        PassportModule,
        JwtModule.registerAsync({
            imports: [ConfigModule.forFeature(authConfig)],
            inject: [ConfigService],
            useFactory: (config: ConfigService<AppConfig, true>) => {
                const { accessSecret, issuer, audience } = config.get('authConfig', { infer: true });
                return {
                    secret: accessSecret,
                    signOptions: { algorithm: 'HS256', issuer, audience },
                    verifyOptions: { algorithms: ['HS256'], issuer, audience },
                };
            },
        }),
        MailModule,
        UsersModule,
    ],
    controllers: [AuthController],
    providers: [
        AuthService,
        TokenService,
        OtpService,
        AppleIdTokenVerifier,
        GoogleIdTokenVerifier,
        ...JWKS_PROVIDERS,
        JwtStrategy,
        AppleStrategy,
        GoogleStrategy,
        EmailOtpStrategy,
        JwtAuthGuard,
    ],
    exports: [JwtAuthGuard, TokenService],
})
export class AuthModule {}
