import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository, type SelectQueryBuilder } from 'typeorm';
import { Delivery, type NewDelivery } from './entities/delivery.entity.js';
import { Route, type RouteAssignment } from './entities/route.entity.js';
import { DeliveryStatus, type RouteStatus } from './route-status.js';

export type RouteFilter = {
  status?: RouteStatus | undefined;
  date?: string | undefined;
  driverId?: string | undefined;
  vehicleId?: string | undefined;
};

@Injectable()
export class RoutesRepository {
  constructor(
    @InjectRepository(Route) private readonly repository: Repository<Route>,
    private readonly dataSource: DataSource,
  ) {}

  findAll({ status, date, driverId, vehicleId }: RouteFilter): Promise<Route[]> {
    const query = this.withRelations()
      .orderBy('route.plannedOn', 'DESC')
      .addOrderBy('route.number', 'DESC');
    if (status !== undefined) query.andWhere('route.status = :status', { status });
    if (date !== undefined) query.andWhere('route.plannedOn = :date', { date });
    if (driverId !== undefined) query.andWhere('route.driverId = :driverId', { driverId });
    if (vehicleId !== undefined) query.andWhere('route.vehicleId = :vehicleId', { vehicleId });
    return query.getMany();
  }

  findById(id: string): Promise<Route | null> {
    return this.withRelations().where('route.id = :id', { id }).getOne();
  }

  /** Cria a rota e as entregas (na ordem do array) em uma transação. */
  async create(assignment: RouteAssignment, deliveries: readonly NewDelivery[]): Promise<string> {
    const route = this.repository.create({
      ...assignment,
      deliveries: deliveries.map((delivery, index) => ({ ...delivery, sequence: index + 1 })),
    });
    const saved = await this.repository.save(route);
    return saved.id;
  }

  /** Atualiza a rota planejada; com `deliveries`, troca a lista inteira. */
  async update(
    id: string,
    assignment: Partial<RouteAssignment>,
    deliveries: readonly NewDelivery[] | undefined,
  ): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      if (Object.keys(assignment).length > 0) await manager.update(Route, { id }, assignment);
      if (deliveries === undefined) return;
      await manager.delete(Delivery, { routeId: id });
      await manager.insert(
        Delivery,
        deliveries.map((delivery, index) => ({ ...delivery, routeId: id, sequence: index + 1 })),
      );
    });
  }

  /** Muda o status da rota e, opcionalmente, cancela as entregas ainda pendentes. */
  async saveLifecycle(route: Route, cancelPendingWith?: string): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      await manager.update(
        Route,
        { id: route.id },
        { status: route.status, startedAt: route.startedAt, finishedAt: route.finishedAt },
      );
      if (cancelPendingWith === undefined) return;
      await manager.update(
        Delivery,
        { routeId: route.id, status: DeliveryStatus.Pending },
        { status: DeliveryStatus.Cancelled, cancelReason: cancelPendingWith },
      );
    });
  }

  private withRelations(): SelectQueryBuilder<Route> {
    return this.repository
      .createQueryBuilder('route')
      .innerJoinAndSelect('route.origin', 'origin')
      .innerJoinAndSelect('route.vehicle', 'vehicle')
      .innerJoinAndSelect('route.driver', 'driver')
      .innerJoinAndSelect('driver.user', 'driverUser')
      .leftJoinAndSelect('route.deliveries', 'delivery');
  }
}
