import type { Path, PathValue } from '@nestjs/config';
import type { AppConfig } from './types/app-config.type.js';

export abstract class AppConfigService {
    abstract get<P extends Path<AppConfig>>(path: P): PathValue<AppConfig, P>;
}
