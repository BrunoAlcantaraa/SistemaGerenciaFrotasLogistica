import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { assertValidPeriod } from '../../common/validation/period.js';
import { DeliveriesRepository } from './deliveries.repository.js';
import type { QueryDeliveriesDto } from './dto/query-deliveries.dto.js';
import type { Delivery } from './entities/delivery.entity.js';
import { DeliveryStatus, OPEN_ROUTE_STATUSES, RouteStatus } from './route-status.js';

export const DELIVERY_NOT_FOUND_MESSAGE = 'Entrega não encontrada';
export const DELIVERY_NOT_PENDING_MESSAGE = 'A entrega já foi concluída ou cancelada';
export const COMPLETE_NEEDS_PROGRESS_MESSAGE =
  'A entrega só pode ser concluída com a rota em andamento';
export const ROUTE_CLOSED_FOR_DELIVERY_MESSAGE = 'A rota desta entrega já foi encerrada';

/** Conclusão e cancelamento de entregas, e a listagem com atrasos (RF6). */
@Injectable()
export class DeliveriesService {
  constructor(
    private readonly deliveriesRepository: DeliveriesRepository,
    private readonly clock: Clock,
  ) {}

  now(): Date {
    return this.clock.now();
  }

  findAll(query: QueryDeliveriesDto): Promise<Delivery[]> {
    assertValidPeriod(query);
    return this.deliveriesRepository.findAll(query, this.clock.now());
  }

  async complete(id: string, user: AuthUser): Promise<Delivery> {
    const delivery = await this.findPending(id, user);
    if (delivery.route.status !== RouteStatus.InProgress) {
      throw new ConflictException(COMPLETE_NEEDS_PROGRESS_MESSAGE);
    }
    delivery.status = DeliveryStatus.Completed;
    delivery.completedAt = this.clock.now();
    await this.deliveriesRepository.save(delivery);
    return delivery;
  }

  async cancel(id: string, user: AuthUser, reason: string): Promise<Delivery> {
    const delivery = await this.findPending(id, user);
    if (!OPEN_ROUTE_STATUSES.includes(delivery.route.status)) {
      throw new ConflictException(ROUTE_CLOSED_FOR_DELIVERY_MESSAGE);
    }
    delivery.status = DeliveryStatus.Cancelled;
    delivery.cancelReason = reason;
    await this.deliveriesRepository.save(delivery);
    return delivery;
  }

  /** O motorista só mexe nas entregas das próprias rotas (as outras respondem 404). */
  private async findPending(id: string, user: AuthUser): Promise<Delivery> {
    const delivery = await this.deliveriesRepository.findById(id);
    const isOwnerOrStaff =
      user.role !== UserRole.Driver || delivery?.route.driver.userId === user.id;
    if (delivery === null || !isOwnerOrStaff) {
      throw new NotFoundException(DELIVERY_NOT_FOUND_MESSAGE);
    }
    if (delivery.status !== DeliveryStatus.Pending) {
      throw new ConflictException(DELIVERY_NOT_PENDING_MESSAGE);
    }
    return delivery;
  }
}
