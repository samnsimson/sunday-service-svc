import type { LoggerService } from '@nestjs/common';
import { utilities as nestWinstonModuleUtilities, WinstonModule } from 'nest-winston';
import * as winston from 'winston';

const dropEmptyStack = winston.format((info) => {
    if (Array.isArray(info.stack) && info.stack.every((line) => line == null)) delete info.stack;
    return info;
});

export class AppLogger {
    static getLogger(appName = 'SundayService'): LoggerService {
        const json = (process.env.LOG_FORMAT || (process.env.NODE_ENV === 'production' ? 'json' : 'text')) === 'json';
        return WinstonModule.createLogger({
            levels: { fatal: 0, error: 1, warn: 2, info: 3, debug: 4, verbose: 5 },
            level: 'verbose',
            defaultMeta: json ? { 'service.name': appName, pid: process.pid } : undefined,
            transports: [
                new winston.transports.Console({
                    format: json
                        ? winston.format.combine(dropEmptyStack(), winston.format.timestamp(), winston.format.json())
                        : winston.format.combine(
                              dropEmptyStack(),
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
