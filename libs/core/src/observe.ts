import { ConfigService } from '@nestjs/config';
import type { ObserveOptions } from '@nestjs/observe';
import type { AppConfig } from './config/index.js';
import { OBSERVE_REDACTION_KEYS } from './logging/redact.js';

export function observeOptionsFactory(serviceId: string) {
    return {
        inject: [ConfigService],
        useFactory: (config: ConfigService<AppConfig, true>): ObserveOptions => {
            const observe = config.get('observeConfig', { infer: true });
            const enabled = !config.get('appConfig.isTest', { infer: true });
            return {
                enabled,
                serviceId,
                appKey: observe.appKey,
                appSecret: observe.appSecret,
                redaction: { keys: OBSERVE_REDACTION_KEYS },
            };
        },
    };
}
