import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClockModule } from '../../common/clock/clock.module.js';
import { RoutesModule } from '../routes/routes.module.js';
import { VehiclesModule } from '../vehicles/vehicles.module.js';
import { Maintenance } from './entities/maintenance.entity.js';
import { ServiceRecord } from './entities/service-record.entity.js';
import { MaintenancesController } from './maintenances.controller.js';
import { MaintenancesRepository } from './maintenances.repository.js';
import { MaintenancesService } from './maintenances.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Maintenance, ServiceRecord]),
    ClockModule,
    RoutesModule,
    VehiclesModule,
  ],
  controllers: [MaintenancesController],
  providers: [MaintenancesService, MaintenancesRepository],
})
export class MaintenancesModule {}
