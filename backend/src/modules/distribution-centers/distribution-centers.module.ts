import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DistributionCentersController } from './distribution-centers.controller.js';
import { DistributionCentersRepository } from './distribution-centers.repository.js';
import { DistributionCentersService } from './distribution-centers.service.js';
import { DistributionCenter } from './entities/distribution-center.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([DistributionCenter])],
  controllers: [DistributionCentersController],
  providers: [DistributionCentersService, DistributionCentersRepository],
  exports: [DistributionCentersService],
})
export class DistributionCentersModule {}
