import { Body, Controller, Get, HttpCode, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { IdParam } from '../../common/decorators/id-param.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { DeliveriesService } from './deliveries.service.js';
import { CancelDto } from './dto/cancel.dto.js';
import { DeliveryListItemDto } from './dto/delivery-list-item.dto.js';
import { DeliveryResponseDto } from './dto/delivery-response.dto.js';
import { QueryDeliveriesDto } from './dto/query-deliveries.dto.js';
import { PLANNERS } from './routes.controller.js';

const PLANNERS_AND_DRIVER = [...PLANNERS, UserRole.Driver];

@Controller('deliveries')
export class DeliveriesController {
  constructor(private readonly deliveriesService: DeliveriesService) {}

  @Get()
  @Roles(PLANNERS)
  async findAll(@Query() query: QueryDeliveriesDto): Promise<DeliveryListItemDto[]> {
    const deliveries = await this.deliveriesService.findAll(query);
    const now = this.deliveriesService.now();
    return deliveries.map((delivery) => new DeliveryListItemDto(delivery, now));
  }

  @Post(':id/complete')
  @HttpCode(200)
  @Roles(PLANNERS_AND_DRIVER)
  async complete(
    @IdParam() id: string,
    @CurrentUser() user: AuthUser,
  ): Promise<DeliveryResponseDto> {
    const delivery = await this.deliveriesService.complete(id, user);
    return new DeliveryResponseDto(delivery, this.deliveriesService.now());
  }

  @Post(':id/cancel')
  @HttpCode(200)
  @Roles(PLANNERS_AND_DRIVER)
  async cancel(
    @IdParam() id: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: CancelDto,
  ): Promise<DeliveryResponseDto> {
    const delivery = await this.deliveriesService.cancel(id, user, dto.reason);
    return new DeliveryResponseDto(delivery, this.deliveriesService.now());
  }
}
