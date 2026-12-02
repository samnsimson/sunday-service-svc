import { SetMetadata } from '@nestjs/common';
import { CHUNK_PRESIGN_THROTTLE } from '../constants/uploads.constant.js';

export const ChunkPresignThrottle = () => SetMetadata(CHUNK_PRESIGN_THROTTLE, true);
