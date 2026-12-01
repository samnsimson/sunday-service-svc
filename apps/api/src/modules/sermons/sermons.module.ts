import { Module } from '@nestjs/common';
import { StorageModule } from '@app/storage';
import { PointsController } from './controllers/points.controller.js';
import { SermonsController } from './controllers/sermons.controller.js';
import { TakeawaysController } from './controllers/takeaways.controller.js';
import { SermonMapper } from './mappers/sermon.mapper.js';
import { PointsService } from './services/points.service.js';
import { SermonsService } from './services/sermons.service.js';
import { TakeawaysService } from './services/takeaways.service.js';

@Module({
    imports: [StorageModule],
    controllers: [SermonsController, PointsController, TakeawaysController],
    providers: [SermonsService, PointsService, TakeawaysService, SermonMapper],
})
export class SermonsModule {}
