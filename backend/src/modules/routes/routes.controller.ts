import { Body, Controller, Get, HttpCode, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { IdParam } from '../../common/decorators/id-param.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { CancelDto } from './dto/cancel.dto.js';
import { CreateRouteDto } from './dto/create-route.dto.js';
import { QueryRoutesDto } from './dto/query-routes.dto.js';
import { RouteResponseDto } from './dto/route-response.dto.js';
import { UpdateRouteDto } from './dto/update-route.dto.js';
import type { Route } from './entities/route.entity.js';
import { RouteLifecycleService } from './route-lifecycle.service.js';
import { RoutesService } from './routes.service.js';

export const PLANNERS = [UserRole.Admin, UserRole.FleetManager, UserRole.Operator];
const PLANNERS_AND_DRIVER = [...PLANNERS, UserRole.Driver];

@Controller('routes')
export class RoutesController {
  constructor(
    private readonly routesService: RoutesService,
    private readonly lifecycle: RouteLifecycleService,
  ) {}

  @Get()
  @Roles(PLANNERS)
  async findAll(@Query() query: QueryRoutesDto): Promise<RouteResponseDto[]> {
    return this.toResponses(await this.routesService.findAll(query));
  }

  @Get('mine')
  @Roles([UserRole.Driver])
  async findMine(@CurrentUser() user: AuthUser): Promise<RouteResponseDto[]> {
    return this.toResponses(await this.routesService.findMine(user));
  }

  @Get(':id')
  @Roles(PLANNERS_AND_DRIVER)
  async findOne(@IdParam() id: string, @CurrentUser() user: AuthUser): Promise<RouteResponseDto> {
    return this.toResponse(await this.routesService.findVisible(id, user));
  }

  @Post()
  @Roles(PLANNERS)
  async create(@Body() dto: CreateRouteDto): Promise<RouteResponseDto> {
    return this.toResponse(await this.routesService.create(dto));
  }

  @Patch(':id')
  @Roles(PLANNERS)
  async update(@IdParam() id: string, @Body() dto: UpdateRouteDto): Promise<RouteResponseDto> {
    return this.toResponse(await this.routesService.update(id, dto));
  }

  @Post(':id/start')
  @HttpCode(200)
  @Roles([UserRole.Driver])
  async start(@IdParam() id: string, @CurrentUser() user: AuthUser): Promise<RouteResponseDto> {
    return this.toResponse(await this.lifecycle.start(id, user));
  }

  @Post(':id/finish')
  @HttpCode(200)
  @Roles(PLANNERS_AND_DRIVER)
  async finish(@IdParam() id: string, @CurrentUser() user: AuthUser): Promise<RouteResponseDto> {
    return this.toResponse(await this.lifecycle.finish(id, user));
  }

  @Post(':id/cancel')
  @HttpCode(200)
  @Roles(PLANNERS)
  async cancel(
    @IdParam() id: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: CancelDto,
  ): Promise<RouteResponseDto> {
    return this.toResponse(await this.lifecycle.cancel(id, user, dto.reason));
  }

  private toResponse(route: Route): RouteResponseDto {
    return new RouteResponseDto(route, this.routesService.now());
  }

  private toResponses(routes: readonly Route[]): RouteResponseDto[] {
    const now = this.routesService.now();
    return routes.map((route) => new RouteResponseDto(route, now));
  }
}
