import { secondsInDay, secondsInHour, secondsInMinute } from 'date-fns/constants';
import { DURATION_PATTERN } from '../constants/config.constant.js';

const UNIT_SECONDS = { s: 1, m: secondsInMinute, h: secondsInHour, d: secondsInDay } as const;

export class ConfigUtils {
    static durationToSeconds(value: string): number {
        const match = DURATION_PATTERN.exec(value);
        if (!match) throw new Error(`Invalid duration "${value}"`);
        return Number(match[1]) * UNIT_SECONDS[match[2] as keyof typeof UNIT_SECONDS];
    }
}
