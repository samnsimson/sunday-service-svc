import { ConfigService } from '@nestjs/config';
import type { ObserveOptions } from '@nestjs/observe';
import type { AppConfig } from './config/index.js';
import { OBSERVE_REDACTION_KEYS } from './logging/redact.js';

/** Shared `ObserveModule.forRootAsync` factory for the api and the worker. */
export function observeOptionsFactory(serviceId: string) {
    return {
        inject: [ConfigService],
        useFactory: (config: ConfigService<AppConfig, true>): ObserveOptions => {
            const observe = config.get('observeConfig', { infer: true });
            return {
                serviceId,
                appKey: observe.appKey,
                appSecret: observe.appSecret,
                // Tests never report. Without keys nothing is sent either.
                enabled: !config.get('appConfig.isTest', { infer: true }),
                redaction: { keys: OBSERVE_REDACTION_KEYS },
            };
        },
    };
}
