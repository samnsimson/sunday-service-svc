import { Module } from '@nestjs/common';
import { BibleController } from './controllers/bible.controller.js';
import { VersesController } from './controllers/verses.controller.js';
import { VersesService } from './services/verses.service.js';

@Module({
    controllers: [VersesController, BibleController],
    providers: [VersesService],
})
export class VersesModule {}
