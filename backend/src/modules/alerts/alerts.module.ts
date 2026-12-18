import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClockModule } from '../../common/clock/clock.module.js';
import { FleetDocument } from '../documents/entities/fleet-document.entity.js';
import { Driver } from '../drivers/entities/driver.entity.js';
import { Vehicle } from '../vehicles/entities/vehicle.entity.js';
import { AlertsController } from './alerts.controller.js';
import { AlertsRepository } from './alerts.repository.js';
import { AlertsService } from './alerts.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Vehicle, Driver, FleetDocument]), ClockModule],
  controllers: [AlertsController],
  providers: [AlertsService, AlertsRepository],
})
export class AlertsModule {}
