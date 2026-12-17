import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClockModule } from '../../common/clock/clock.module.js';
import { DistributionCentersModule } from '../distribution-centers/distribution-centers.module.js';
import { DriversModule } from '../drivers/drivers.module.js';
import { VehiclesModule } from '../vehicles/vehicles.module.js';
import { DeliveriesController } from './deliveries.controller.js';
import { DeliveriesRepository } from './deliveries.repository.js';
import { DeliveriesService } from './deliveries.service.js';
import { Delivery } from './entities/delivery.entity.js';
import { Route } from './entities/route.entity.js';
import { RouteAssignmentValidator } from './route-assignment-validator.js';
import { RouteLifecycleService } from './route-lifecycle.service.js';
import { RoutesController } from './routes.controller.js';
import { RoutesRepository } from './routes.repository.js';
import { RoutesService } from './routes.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Route, Delivery]),
    ClockModule,
    DistributionCentersModule,
    DriversModule,
    VehiclesModule,
  ],
  controllers: [RoutesController, DeliveriesController],
  providers: [
    RoutesService,
    RoutesRepository,
    RouteLifecycleService,
    RouteAssignmentValidator,
    DeliveriesService,
    DeliveriesRepository,
  ],
  exports: [RoutesService],
})
export class RoutesModule {}
