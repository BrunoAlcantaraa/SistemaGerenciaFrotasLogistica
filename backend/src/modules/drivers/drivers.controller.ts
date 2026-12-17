import { Body, Controller, Get, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { IdParam } from '../../common/decorators/id-param.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { DriversService } from './drivers.service.js';
import { CreateDriverDto } from './dto/create-driver.dto.js';
import { DriverResponseDto } from './dto/driver-response.dto.js';
import { QueryDriversDto } from './dto/query-drivers.dto.js';
import { UpdateDriverDto } from './dto/update-driver.dto.js';

const MANAGERS = [UserRole.Admin, UserRole.FleetManager];
const VIEWERS = [UserRole.Admin, UserRole.FleetManager, UserRole.Operator];

@Controller('drivers')
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @Get()
  @Roles(VIEWERS)
  async findAll(@Query() query: QueryDriversDto): Promise<DriverResponseDto[]> {
    const drivers = await this.driversService.findAll(query);
    const today = this.driversService.today();
    return drivers.map((driver) => new DriverResponseDto(driver, today));
  }

  /** Perfil do próprio motorista; declarada antes de `:id`. */
  @Get('me')
  @Roles([UserRole.Driver])
  async findMe(@CurrentUser() user: AuthUser): Promise<DriverResponseDto> {
    const driver = await this.driversService.findByUserId(user.id);
    return new DriverResponseDto(driver, this.driversService.today());
  }

  @Get(':id')
  @Roles(VIEWERS)
  async findOne(@IdParam() id: string): Promise<DriverResponseDto> {
    return new DriverResponseDto(
      await this.driversService.findById(id),
      this.driversService.today(),
    );
  }

  @Post()
  @Roles(MANAGERS)
  async create(@Body() dto: CreateDriverDto): Promise<DriverResponseDto> {
    return new DriverResponseDto(
      await this.driversService.create(dto),
      this.driversService.today(),
    );
  }

  @Patch(':id')
  @Roles(MANAGERS)
  async update(@IdParam() id: string, @Body() dto: UpdateDriverDto): Promise<DriverResponseDto> {
    const driver = await this.driversService.update(id, dto);
    return new DriverResponseDto(driver, this.driversService.today());
  }
}
