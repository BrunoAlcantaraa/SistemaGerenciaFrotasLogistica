import { ConflictException, Injectable } from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { VehicleStatus } from '../vehicles/vehicle-status.js';
import { CANCEL_REASON_MAX_LENGTH } from './dto/route-constraints.js';
import type { Route } from './entities/route.entity.js';
import { VEHICLE_UNAVAILABLE_MESSAGE } from './route-assignment-validator.js';
import { DeliveryStatus, OPEN_ROUTE_STATUSES, RouteStatus } from './route-status.js';
import { RoutesRepository } from './routes.repository.js';
import { RoutesService } from './routes.service.js';

export const NOT_PLANNED_MESSAGE = 'Só é possível iniciar uma rota planejada';
export const TOO_EARLY_MESSAGE = 'A rota só pode ser iniciada a partir do dia planejado';
export const NOT_IN_PROGRESS_MESSAGE = 'A rota não está em andamento';
export const PENDING_DELIVERIES_MESSAGE =
  'Conclua ou cancele as entregas pendentes antes de encerrar a rota';
export const ROUTE_CLOSED_MESSAGE = 'A rota já foi concluída ou cancelada';

/** Início, encerramento e cancelamento da rota (RF4). */
@Injectable()
export class RouteLifecycleService {
  constructor(
    private readonly routes: RoutesService,
    private readonly routesRepository: RoutesRepository,
    private readonly clock: Clock,
  ) {}

  /** O motorista inicia a própria rota no dia planejado (ou depois). */
  async start(id: string, user: AuthUser): Promise<Route> {
    const route = await this.routes.findVisible(id, user);
    if (route.status !== RouteStatus.Planned) throw new ConflictException(NOT_PLANNED_MESSAGE);
    if (route.plannedOn > this.clock.today()) throw new ConflictException(TOO_EARLY_MESSAGE);
    if (route.vehicle.status !== VehicleStatus.Active) {
      throw new ConflictException(VEHICLE_UNAVAILABLE_MESSAGE);
    }
    route.status = RouteStatus.InProgress;
    route.startedAt = this.clock.now();
    await this.routesRepository.saveLifecycle(route);
    return this.routes.reload(id);
  }

  async finish(id: string, user: AuthUser): Promise<Route> {
    const route = await this.routes.findVisible(id, user);
    if (route.status !== RouteStatus.InProgress) {
      throw new ConflictException(NOT_IN_PROGRESS_MESSAGE);
    }
    if (route.deliveries.some((delivery) => delivery.status === DeliveryStatus.Pending)) {
      throw new ConflictException(PENDING_DELIVERIES_MESSAGE);
    }
    route.status = RouteStatus.Completed;
    route.finishedAt = this.clock.now();
    await this.routesRepository.saveLifecycle(route);
    return this.routes.reload(id);
  }

  /** Cancela a rota aberta; as entregas pendentes são canceladas com o mesmo motivo. */
  async cancel(id: string, user: AuthUser, reason: string): Promise<Route> {
    const route = await this.routes.findVisible(id, user);
    if (!OPEN_ROUTE_STATUSES.includes(route.status)) {
      throw new ConflictException(ROUTE_CLOSED_MESSAGE);
    }
    route.status = RouteStatus.Cancelled;
    route.finishedAt = this.clock.now();
    const deliveryReason = `Rota cancelada: ${reason}`.slice(0, CANCEL_REASON_MAX_LENGTH);
    await this.routesRepository.saveLifecycle(route, deliveryReason);
    return this.routes.reload(id);
  }
}
