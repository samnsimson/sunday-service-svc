import type { LoggerService } from '@nestjs/common';
import { utilities as nestWinstonModuleUtilities, WinstonModule } from 'nest-winston';
import * as winston from 'winston';

export class AppLogger {
    static getLogger(appName = 'SundayService'): LoggerService {
        return WinstonModule.createLogger({
            levels: { fatal: 0, error: 1, warn: 2, info: 3, debug: 4, verbose: 5 },
            level: 'verbose',
            transports: [
                new winston.transports.Console({
                    format: winston.format.combine(
                        winston.format.timestamp(),
                        winston.format.ms(),
                        nestWinstonModuleUtilities.format.nestLike(appName, {
                            colors: true,
                            prettyPrint: true,
                            processId: true,
                            appName: true,
                        }),
                    ),
                }),
            ],
        });
    }
}
