import { Body, Controller, Get, HttpCode, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { IdParam } from '../../common/decorators/id-param.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { CreateMaintenanceDto } from './dto/create-maintenance.dto.js';
import { CreateServiceRecordDto } from './dto/create-service-record.dto.js';
import { MaintenanceResponseDto } from './dto/maintenance-response.dto.js';
import { QueryMaintenancesDto } from './dto/query-maintenances.dto.js';
import { MaintenancesService } from './maintenances.service.js';

const MANAGERS = [UserRole.Admin, UserRole.FleetManager];
const WORKSHOP = [...MANAGERS, UserRole.Mechanic];

@Controller('maintenances')
export class MaintenancesController {
  constructor(private readonly maintenancesService: MaintenancesService) {}

  @Get()
  @Roles(WORKSHOP)
  async findAll(@Query() query: QueryMaintenancesDto): Promise<MaintenanceResponseDto[]> {
    const maintenances = await this.maintenancesService.findAll(query);
    return maintenances.map((maintenance) => new MaintenanceResponseDto(maintenance));
  }

  @Get(':id')
  @Roles(WORKSHOP)
  async findOne(@IdParam() id: string): Promise<MaintenanceResponseDto> {
    return new MaintenanceResponseDto(await this.maintenancesService.findById(id));
  }

  @Post()
  @Roles(MANAGERS)
  async create(@Body() dto: CreateMaintenanceDto): Promise<MaintenanceResponseDto> {
    return new MaintenanceResponseDto(await this.maintenancesService.create(dto));
  }

  @Post(':id/start')
  @HttpCode(200)
  @Roles(WORKSHOP)
  async start(@IdParam() id: string): Promise<MaintenanceResponseDto> {
    return new MaintenanceResponseDto(await this.maintenancesService.start(id));
  }

  @Post(':id/finish')
  @HttpCode(200)
  @Roles(WORKSHOP)
  async finish(@IdParam() id: string): Promise<MaintenanceResponseDto> {
    return new MaintenanceResponseDto(await this.maintenancesService.finish(id));
  }

  /** RF9: só o mecânico registra serviços. */
  @Post(':id/services')
  @Roles([UserRole.Mechanic])
  async addService(
    @IdParam() id: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateServiceRecordDto,
  ): Promise<MaintenanceResponseDto> {
    return new MaintenanceResponseDto(await this.maintenancesService.addService(id, user, dto));
  }
}
