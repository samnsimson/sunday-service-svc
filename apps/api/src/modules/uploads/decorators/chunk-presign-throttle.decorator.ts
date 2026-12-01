import { SetMetadata } from '@nestjs/common';
import { CHUNK_PRESIGN_THROTTLE } from '../constants/chunk-presign-throttle.constant.js';

export const ChunkPresignThrottle = () => SetMetadata(CHUNK_PRESIGN_THROTTLE, true);
