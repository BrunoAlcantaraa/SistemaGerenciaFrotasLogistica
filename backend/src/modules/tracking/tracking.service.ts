import { ConflictException, Injectable } from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import type { Route } from '../routes/entities/route.entity.js';
import { RouteStatus } from '../routes/route-status.js';
import { RoutesService } from '../routes/routes.service.js';
import type { CreatePositionDto } from './dto/create-position.dto.js';
import type { Position } from './entities/position.entity.js';
import { TrackingRepository } from './tracking.repository.js';

export const NO_ROUTE_IN_PROGRESS_MESSAGE =
  'Você não tem rota em andamento: inicie a rota para enviar a localização';

export type LiveRoute = { route: Route; position: Position | undefined };

@Injectable()
export class TrackingService {
  constructor(
    private readonly trackingRepository: TrackingRepository,
    private readonly routes: RoutesService,
    private readonly clock: Clock,
  ) {}

  now(): Date {
    return this.clock.now();
  }

  /** Só o motorista com rota em andamento envia posição; ela fica ligada à rota e ao veículo. */
  async record(user: AuthUser, dto: CreatePositionDto): Promise<Position> {
    const route = await this.routes.findInProgressFor(user);
    if (route === null) throw new ConflictException(NO_ROUTE_IN_PROGRESS_MESSAGE);
    return this.trackingRepository.create({
      routeId: route.id,
      vehicleId: route.vehicleId,
      latitude: dto.latitude,
      longitude: dto.longitude,
      speedKmh: dto.speedKmh ?? null,
      recordedAt: this.clock.now(),
    });
  }

  /** Rotas em andamento com a última posição de cada uma (o mapa consulta por polling). */
  async live(): Promise<LiveRoute[]> {
    const routes = await this.routes.findAll({ status: RouteStatus.InProgress });
    const positions = await this.trackingRepository.latestByRoute(routes.map((route) => route.id));
    const byRoute = new Map(positions.map((position) => [position.routeId, position]));
    return routes.map((route) => ({ route, position: byRoute.get(route.id) }));
  }

  /** Trajeto da rota; o motorista só vê o das próprias rotas. */
  async trail(routeId: string, user: AuthUser): Promise<Position[]> {
    await this.routes.findVisible(routeId, user);
    return this.trackingRepository.trail(routeId);
  }
}
