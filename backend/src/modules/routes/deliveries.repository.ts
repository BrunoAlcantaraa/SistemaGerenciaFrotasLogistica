import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository, type SelectQueryBuilder } from 'typeorm';
import { BUSINESS_TIME_ZONE } from '../../common/clock/clock.js';
import { Delivery } from './entities/delivery.entity.js';
import type { DeliveryStatus } from './route-status.js';

export type DeliveryFilter = {
  status?: DeliveryStatus | undefined;
  late?: boolean | undefined;
  from?: string | undefined;
  to?: string | undefined;
};

const MAX_LISTED_DELIVERIES = 500;

@Injectable()
export class DeliveriesRepository {
  constructor(@InjectRepository(Delivery) private readonly repository: Repository<Delivery>) {}

  findAll(filter: DeliveryFilter, now: Date): Promise<Delivery[]> {
    const query = this.withRoute()
      .orderBy('delivery.dueAt', 'DESC')
      .addOrderBy('delivery.sequence', 'ASC')
      .take(MAX_LISTED_DELIVERIES);
    if (filter.status !== undefined) {
      query.andWhere('delivery.status = :status', { status: filter.status });
    }
    if (filter.late === true) this.onlyLate(query, now);
    // Dias do prazo no fuso da empresa: [from 00:00, to + 1 dia 00:00).
    const tz = BUSINESS_TIME_ZONE;
    if (filter.from !== undefined) {
      query.andWhere(`delivery.dueAt >= (CAST(:from AS date)::timestamp AT TIME ZONE :tz)`, {
        from: filter.from,
        tz,
      });
    }
    if (filter.to !== undefined) {
      query.andWhere(`delivery.dueAt < ((CAST(:to AS date) + 1)::timestamp AT TIME ZONE :tz)`, {
        to: filter.to,
        tz,
      });
    }
    return query.getMany();
  }

  findById(id: string): Promise<Delivery | null> {
    return this.withRoute().where('delivery.id = :id', { id }).getOne();
  }

  async save(delivery: Delivery): Promise<void> {
    await this.repository.update(
      { id: delivery.id },
      {
        status: delivery.status,
        completedAt: delivery.completedAt,
        cancelReason: delivery.cancelReason,
      },
    );
  }

  /** Mesma regra de `isDeliveryLate`. */
  private onlyLate(query: SelectQueryBuilder<Delivery>, now: Date): void {
    query.andWhere(
      new Brackets((where) => {
        where
          .where(`(delivery.status = 'pending' AND delivery.dueAt < :now)`, { now })
          .orWhere(`(delivery.status = 'completed' AND delivery.completedAt > delivery.dueAt)`);
      }),
    );
  }

  private withRoute(): SelectQueryBuilder<Delivery> {
    return this.repository
      .createQueryBuilder('delivery')
      .innerJoinAndSelect('delivery.route', 'route')
      .innerJoinAndSelect('route.vehicle', 'vehicle')
      .innerJoinAndSelect('route.driver', 'driver')
      .innerJoinAndSelect('driver.user', 'driverUser');
  }
}
