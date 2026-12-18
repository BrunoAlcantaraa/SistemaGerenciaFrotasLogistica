import { Controller, Get, Query } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { UserRole } from '../../common/types/user-role.js';
import { QueryPeriodDto } from './dto/query-period.dto.js';
import type {
  FinancialReportDto,
  IndicatorsDto,
  OperationalReportDto,
  ProductivityReportDto,
} from './dto/report-responses.dto.js';
import { ReportsService } from './reports.service.js';

// RF11 e RF12: indicadores e relatórios são do gestor (e do admin).
const MANAGERS = [UserRole.Admin, UserRole.FleetManager];

/** Todas as rotas aceitam `?from=AAAA-MM-DD&to=AAAA-MM-DD` (padrão: últimos 30 dias). */
@Controller('reports')
@Roles(MANAGERS)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('indicators')
  indicators(@Query() query: QueryPeriodDto): Promise<IndicatorsDto> {
    return this.reportsService.indicators(query);
  }

  @Get('operational')
  operational(@Query() query: QueryPeriodDto): Promise<OperationalReportDto> {
    return this.reportsService.operational(query);
  }

  @Get('financial')
  financial(@Query() query: QueryPeriodDto): Promise<FinancialReportDto> {
    return this.reportsService.financial(query);
  }

  @Get('productivity')
  productivity(@Query() query: QueryPeriodDto): Promise<ProductivityReportDto> {
    return this.reportsService.productivity(query);
  }
}
