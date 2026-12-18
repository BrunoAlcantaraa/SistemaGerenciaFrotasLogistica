import { Module } from '@nestjs/common';
import { ClockModule } from '../../common/clock/clock.module.js';
import { CostsReportRepository } from './costs-report.repository.js';
import { OperationsReportRepository } from './operations-report.repository.js';
import { ReportsController } from './reports.controller.js';
import { ReportsService } from './reports.service.js';

@Module({
  imports: [ClockModule],
  controllers: [ReportsController],
  providers: [ReportsService, OperationsReportRepository, CostsReportRepository],
})
export class ReportsModule {}
