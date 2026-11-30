import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { CoreModule, observeOptionsFactory } from '@app/core';
import { DatabaseModule } from '@app/database';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({ imports: [CoreModule, ObserveModule.forRootAsync(observeOptionsFactory('sunday-service-worker')), DatabaseModule] })
export class WorkerModule {}
