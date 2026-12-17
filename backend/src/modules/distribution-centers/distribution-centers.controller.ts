import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Patch, Post } from '@nestjs/common';
import { IdParam } from '../../common/decorators/id-param.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { UserRole } from '../../common/types/user-role.js';
import { DistributionCentersService } from './distribution-centers.service.js';
import { CreateDistributionCenterDto } from './dto/create-distribution-center.dto.js';
import { DistributionCenterResponseDto } from './dto/distribution-center-response.dto.js';
import { UpdateDistributionCenterDto } from './dto/update-distribution-center.dto.js';

/** Leitura para qualquer usuário logado (origem das rotas); escrita só do admin. */
@Controller('distribution-centers')
export class DistributionCentersController {
  constructor(private readonly service: DistributionCentersService) {}

  @Get()
  async findAll(): Promise<DistributionCenterResponseDto[]> {
    const centers = await this.service.findAll();
    return centers.map((center) => new DistributionCenterResponseDto(center));
  }

  @Get(':id')
  async findOne(@IdParam() id: string): Promise<DistributionCenterResponseDto> {
    return new DistributionCenterResponseDto(await this.service.findById(id));
  }

  @Post()
  @Roles([UserRole.Admin])
  async create(@Body() dto: CreateDistributionCenterDto): Promise<DistributionCenterResponseDto> {
    return new DistributionCenterResponseDto(await this.service.create(dto));
  }

  @Patch(':id')
  @Roles([UserRole.Admin])
  async update(
    @IdParam() id: string,
    @Body() dto: UpdateDistributionCenterDto,
  ): Promise<DistributionCenterResponseDto> {
    return new DistributionCenterResponseDto(await this.service.update(id, dto));
  }

  @Delete(':id')
  @Roles([UserRole.Admin])
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@IdParam() id: string): Promise<void> {
    return this.service.remove(id);
  }
}
