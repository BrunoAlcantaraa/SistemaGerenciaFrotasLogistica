import { Body, Controller, Get, Post } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { IdParam } from '../../common/decorators/id-param.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { PLANNERS } from '../routes/routes.controller.js';
import { CreatePositionDto } from './dto/create-position.dto.js';
import { LiveVehicleDto } from './dto/live-vehicle.dto.js';
import { PositionResponseDto } from './dto/position-response.dto.js';
import { TrackingService } from './tracking.service.js';

@Controller('tracking')
export class TrackingController {
  constructor(private readonly trackingService: TrackingService) {}

  @Post('positions')
  @Roles([UserRole.Driver])
  async record(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreatePositionDto,
  ): Promise<PositionResponseDto> {
    return new PositionResponseDto(await this.trackingService.record(user, dto));
  }

  @Get('live')
  @Roles(PLANNERS)
  async live(): Promise<LiveVehicleDto[]> {
    const now = this.trackingService.now();
    const live = await this.trackingService.live();
    return live.map(({ route, position }) => new LiveVehicleDto(route, position, now));
  }

  @Get('routes/:id/positions')
  @Roles([...PLANNERS, UserRole.Driver])
  async trail(
    @IdParam() id: string,
    @CurrentUser() user: AuthUser,
  ): Promise<PositionResponseDto[]> {
    const positions = await this.trackingService.trail(id, user);
    return positions.map((position) => new PositionResponseDto(position));
  }
}
