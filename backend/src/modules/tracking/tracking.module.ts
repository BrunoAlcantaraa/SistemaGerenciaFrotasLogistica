import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClockModule } from '../../common/clock/clock.module.js';
import { RoutesModule } from '../routes/routes.module.js';
import { Position } from './entities/position.entity.js';
import { TrackingController } from './tracking.controller.js';
import { TrackingRepository } from './tracking.repository.js';
import { TrackingService } from './tracking.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Position]), ClockModule, RoutesModule],
  controllers: [TrackingController],
  providers: [TrackingService, TrackingRepository],
})
export class TrackingModule {}
