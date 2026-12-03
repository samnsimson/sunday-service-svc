import type { ThrottlerStorage } from '@nestjs/throttler';
import type { Cache } from '@nestjs/cache-manager';
import { CacheUtils } from '@app/core';

const SCRIPT = `
local blockTtl = redis.call('PTTL', KEYS[2])
if blockTtl > 0 then
  return { tonumber(redis.call('GET', KEYS[1]) or ARGV[2]), math.max(redis.call('PTTL', KEYS[1]), 0), 1, blockTtl }
end
local hits = redis.call('INCR', KEYS[1])
if hits == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end
local ttl = redis.call('PTTL', KEYS[1])
if hits > tonumber(ARGV[2]) then
  redis.call('SET', KEYS[2], '1', 'PX', ARGV[3])
  return { hits, ttl, 1, tonumber(ARGV[3]) }
end
return { hits, ttl, 0, 0 }
`;

export class RedisThrottlerStorage implements ThrottlerStorage {
    constructor(
        private readonly cacheManager: Cache,
        private readonly prefix = 'throttle:',
    ) {}

    async increment(key: string, ttl: number, limit: number, blockDuration: number, throttlerName: string) {
        const base = `${this.prefix}${throttlerName}:${key}`;
        const block = blockDuration > 0 ? blockDuration : ttl;
        const [totalHits, ttlMs, blocked, blockMs] = (await (
            await CacheUtils.redisClient(this.cacheManager)
        ).eval(SCRIPT, {
            keys: [`${base}:hits`, `${base}:block`],
            arguments: [String(ttl), String(limit), String(block)],
        })) as number[];
        return {
            totalHits,
            timeToExpire: Math.ceil(ttlMs / 1000),
            isBlocked: blocked === 1,
            timeToBlockExpire: Math.ceil(blockMs / 1000),
        };
    }
}
