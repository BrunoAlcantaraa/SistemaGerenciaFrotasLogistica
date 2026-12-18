import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { CreateRefuelingDto } from './dto/create-refueling.dto.js';
import { QueryRefuelingsDto } from './dto/query-refuelings.dto.js';
import { RefuelingResponseDto } from './dto/refueling-response.dto.js';
import { RefuelingsService } from './refuelings.service.js';

const VIEWERS = [UserRole.Admin, UserRole.FleetManager];

@Controller('refuelings')
export class RefuelingsController {
  constructor(private readonly refuelingsService: RefuelingsService) {}

  @Get()
  @Roles(VIEWERS)
  async findAll(@Query() query: QueryRefuelingsDto): Promise<RefuelingResponseDto[]> {
    const refuelings = await this.refuelingsService.findAll(query);
    return refuelings.map((refueling) => new RefuelingResponseDto(refueling));
  }

  @Get('mine')
  @Roles([UserRole.Driver])
  async findMine(@CurrentUser() user: AuthUser): Promise<RefuelingResponseDto[]> {
    const refuelings = await this.refuelingsService.findMine(user);
    return refuelings.map((refueling) => new RefuelingResponseDto(refueling));
  }

  @Post()
  @Roles([UserRole.Driver])
  async create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateRefuelingDto,
  ): Promise<RefuelingResponseDto> {
    return new RefuelingResponseDto(await this.refuelingsService.create(user, dto));
  }
}
