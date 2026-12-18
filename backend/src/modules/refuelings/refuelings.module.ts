import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClockModule } from '../../common/clock/clock.module.js';
import { DriversModule } from '../drivers/drivers.module.js';
import { RoutesModule } from '../routes/routes.module.js';
import { Refueling } from './entities/refueling.entity.js';
import { RefuelingsController } from './refuelings.controller.js';
import { RefuelingsRepository } from './refuelings.repository.js';
import { RefuelingsService } from './refuelings.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Refueling]), ClockModule, DriversModule, RoutesModule],
  controllers: [RefuelingsController],
  providers: [RefuelingsService, RefuelingsRepository],
})
export class RefuelingsModule {}
