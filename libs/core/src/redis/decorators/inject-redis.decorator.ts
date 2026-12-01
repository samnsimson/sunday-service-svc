import { Inject } from '@nestjs/common';
import { REDIS_CLIENT } from '../constants/redis-client.constant.js';

export const InjectRedis = () => Inject(REDIS_CLIENT);
