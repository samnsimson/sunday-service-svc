import type { ObserveOptions } from '@nestjs/observe';
import { AppConfigService } from './config/index.js';
import { OBSERVE_REDACTION_KEYS } from './logging/redact.js';

export function observeOptionsFactory(serviceId: string) {
    return {
        inject: [AppConfigService],
        useFactory: (config: AppConfigService): ObserveOptions => {
            const observe = config.get('observeConfig');
            const enabled = !config.get('appConfig.isTest');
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
