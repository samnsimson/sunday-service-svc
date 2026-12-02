import { Inject } from '@nestjs/common';
import { REDIS_CLIENT } from '../constants/redis.constant.js';

export const InjectRedis = () => Inject(REDIS_CLIENT);
