import { Body, Controller, Get, Patch, Post, Query } from '@nestjs/common';
import { IdParam } from '../../common/decorators/id-param.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { UserRole } from '../../common/types/user-role.js';
import { CreateVehicleDto } from './dto/create-vehicle.dto.js';
import { QueryVehiclesDto } from './dto/query-vehicles.dto.js';
import { UpdateVehicleStatusDto } from './dto/update-vehicle-status.dto.js';
import { UpdateVehicleDto } from './dto/update-vehicle.dto.js';
import { VehicleResponseDto } from './dto/vehicle-response.dto.js';
import { VehiclesService } from './vehicles.service.js';

const MANAGERS = [UserRole.Admin, UserRole.FleetManager];
const VIEWERS = [UserRole.Admin, UserRole.FleetManager, UserRole.Operator, UserRole.Mechanic];

@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  @Get()
  @Roles(VIEWERS)
  async findAll(@Query() query: QueryVehiclesDto): Promise<VehicleResponseDto[]> {
    const vehicles = await this.vehiclesService.findAll(query);
    return vehicles.map((vehicle) => new VehicleResponseDto(vehicle));
  }

  @Get(':id')
  @Roles(VIEWERS)
  async findOne(@IdParam() id: string): Promise<VehicleResponseDto> {
    return new VehicleResponseDto(await this.vehiclesService.findById(id));
  }

  @Post()
  @Roles(MANAGERS)
  async create(@Body() dto: CreateVehicleDto): Promise<VehicleResponseDto> {
    return new VehicleResponseDto(await this.vehiclesService.create(dto));
  }

  /** Declarada antes de `:id` por clareza; o caminho tem um segmento a mais. */
  @Patch(':id/status')
  @Roles(MANAGERS)
  async setStatus(
    @IdParam() id: string,
    @Body() dto: UpdateVehicleStatusDto,
  ): Promise<VehicleResponseDto> {
    return new VehicleResponseDto(await this.vehiclesService.setStatus(id, dto.status));
  }

  @Patch(':id')
  @Roles(MANAGERS)
  async update(@IdParam() id: string, @Body() dto: UpdateVehicleDto): Promise<VehicleResponseDto> {
    return new VehicleResponseDto(await this.vehiclesService.update(id, dto));
  }
}
