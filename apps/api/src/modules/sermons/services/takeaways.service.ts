import { Injectable } from '@nestjs/common';
import { AppException } from '@app/core';
import { SermonsRepository } from '@app/database';
import type { TakeawayDto } from '../dto/notes/takeaway.dto.js';
import type { UpdateTakeawayDto } from '../dto/notes/update-takeaway.dto.js';
import { SermonMapper } from '../mappers/sermon.mapper.js';
import { SermonsUtils } from '../utils/sermons.util.js';

@Injectable()
export class TakeawaysService {
    constructor(
        private readonly sermonRepo: SermonsRepository,
        private readonly sermonMapper: SermonMapper,
    ) {}

    async update(userId: string, sermonId: string, takeawayId: string, dto: UpdateTakeawayDto): Promise<TakeawayDto> {
        if (!(await this.sermonRepo.findOwnedById(userId, sermonId))) throw SermonsUtils.sermonNotFound();
        if (!(await this.sermonRepo.findTakeaway(userId, sermonId, takeawayId))) throw AppException.notFound('Takeaway not found');
        await this.sermonRepo.updateTakeaway(userId, takeawayId, {
            ...(dto.done !== undefined && { done: dto.done }),
            ...(dto.text !== undefined && { text: dto.text }),
        });
        const takeaway = await this.sermonRepo.findTakeaway(userId, sermonId, takeawayId);
        if (!takeaway) throw AppException.notFound('Takeaway not found');
        return this.sermonMapper.toTakeaway(takeaway);
    }
}
