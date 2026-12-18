import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import { isUniqueViolation } from '../../common/database/postgres-errors.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { DriversService } from '../drivers/drivers.service.js';
import type { CreateRouteDto } from './dto/create-route.dto.js';
import type { DeliveryInputDto } from './dto/delivery-input.dto.js';
import type { QueryRoutesDto } from './dto/query-routes.dto.js';
import type { UpdateRouteDto } from './dto/update-route.dto.js';
import type { NewDelivery } from './entities/delivery.entity.js';
import {
  ROUTE_DRIVER_DAY_INDEX,
  ROUTE_VEHICLE_DAY_INDEX,
  type Route,
  type RouteAssignment,
} from './entities/route.entity.js';
import { RouteAssignmentValidator } from './route-assignment-validator.js';
import { RouteStatus } from './route-status.js';
import { RoutesRepository } from './routes.repository.js';

export const ROUTE_NOT_FOUND_MESSAGE = 'Rota não encontrada';
export const ROUTE_NOT_EDITABLE_MESSAGE = 'Só é possível alterar rotas planejadas';
export const VEHICLE_BUSY_MESSAGE = 'O veículo já tem uma rota aberta nesta data';
export const DRIVER_BUSY_MESSAGE = 'O motorista já tem uma rota aberta nesta data';

@Injectable()
export class RoutesService {
  constructor(
    private readonly routesRepository: RoutesRepository,
    private readonly validator: RouteAssignmentValidator,
    private readonly drivers: DriversService,
    private readonly clock: Clock,
  ) {}

  now(): Date {
    return this.clock.now();
  }

  findAll(query: QueryRoutesDto): Promise<Route[]> {
    return this.routesRepository.findAll(query);
  }

  /** Rotas do motorista logado. */
  async findMine(user: AuthUser): Promise<Route[]> {
    const driver = await this.drivers.findByUserId(user.id);
    return this.routesRepository.findAll({ driverId: driver.id });
  }

  /** Rota em andamento do motorista logado (no máximo uma por dia), ou null. */
  async findInProgressFor(user: AuthUser): Promise<Route | null> {
    const driver = await this.drivers.findByUserId(user.id);
    const [route] = await this.routesRepository.findAll({
      driverId: driver.id,
      status: RouteStatus.InProgress,
    });
    return route ?? null;
  }

  /** Indica se o veículo está rodando agora (manutenção não pode começar). */
  async isVehicleOnRoute(vehicleId: string): Promise<boolean> {
    const routes = await this.routesRepository.findAll({
      vehicleId,
      status: RouteStatus.InProgress,
    });
    return routes.length > 0;
  }

  /** O motorista só enxerga as próprias rotas (as dos outros respondem 404). */
  async findVisible(id: string, user: AuthUser): Promise<Route> {
    const route = await this.routesRepository.findById(id);
    const isOwnerOrStaff = user.role !== UserRole.Driver || route?.driver.userId === user.id;
    if (route === null || !isOwnerOrStaff) throw new NotFoundException(ROUTE_NOT_FOUND_MESSAGE);
    return route;
  }

  async create(dto: CreateRouteDto): Promise<Route> {
    const assignment: RouteAssignment = {
      originId: dto.originId,
      vehicleId: dto.vehicleId,
      driverId: dto.driverId,
      plannedOn: dto.plannedOn,
    };
    await this.validator.validate(assignment, this.clock.today());
    const id = await translateBusyConflict(() =>
      this.routesRepository.create(assignment, toNewDeliveries(dto.deliveries)),
    );
    return this.reload(id);
  }

  async update(id: string, dto: UpdateRouteDto): Promise<Route> {
    const route = await this.reload(id);
    if (route.status !== RouteStatus.Planned) {
      throw new ConflictException(ROUTE_NOT_EDITABLE_MESSAGE);
    }
    const changes: Partial<RouteAssignment> = {};
    if (dto.originId !== undefined) changes.originId = dto.originId;
    if (dto.vehicleId !== undefined) changes.vehicleId = dto.vehicleId;
    if (dto.driverId !== undefined) changes.driverId = dto.driverId;
    if (dto.plannedOn !== undefined) changes.plannedOn = dto.plannedOn;
    await this.validator.validate(
      {
        originId: changes.originId ?? route.originId,
        vehicleId: changes.vehicleId ?? route.vehicleId,
        driverId: changes.driverId ?? route.driverId,
        plannedOn: changes.plannedOn ?? route.plannedOn,
      },
      this.clock.today(),
    );
    const deliveries = dto.deliveries === undefined ? undefined : toNewDeliveries(dto.deliveries);
    await translateBusyConflict(() => this.routesRepository.update(id, changes, deliveries));
    return this.reload(id);
  }

  async reload(id: string): Promise<Route> {
    const route = await this.routesRepository.findById(id);
    if (route === null) throw new NotFoundException(ROUTE_NOT_FOUND_MESSAGE);
    return route;
  }
}

function toNewDeliveries(deliveries: readonly DeliveryInputDto[]): NewDelivery[] {
  return deliveries.map((delivery) => ({
    recipient: delivery.recipient,
    address: delivery.address,
    latitude: delivery.latitude,
    longitude: delivery.longitude,
    dueAt: new Date(delivery.dueAt),
  }));
}

/** Os índices únicos parciais garantem um veículo/motorista por rota aberta no dia. */
export async function translateBusyConflict<T>(action: () => Promise<T>): Promise<T> {
  try {
    return await action();
  } catch (error) {
    if (isUniqueViolation(error, ROUTE_VEHICLE_DAY_INDEX)) {
      throw new ConflictException(VEHICLE_BUSY_MESSAGE);
    }
    if (isUniqueViolation(error, ROUTE_DRIVER_DAY_INDEX)) {
      throw new ConflictException(DRIVER_BUSY_MESSAGE);
    }
    throw error;
  }
}
