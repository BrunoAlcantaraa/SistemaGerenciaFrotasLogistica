import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository, type SelectQueryBuilder } from 'typeorm';
import { BUSINESS_TIME_ZONE } from '../../common/clock/clock.js';
import { Vehicle } from '../vehicles/entities/vehicle.entity.js';
import { type NewRefueling, Refueling } from './entities/refueling.entity.js';

export type RefuelingFilter = {
  vehicleId?: string | undefined;
  driverId?: string | undefined;
  from?: string | undefined;
  to?: string | undefined;
};

@Injectable()
export class RefuelingsRepository {
  constructor(
    @InjectRepository(Refueling) private readonly repository: Repository<Refueling>,
    private readonly dataSource: DataSource,
  ) {}

  findAll(filter: RefuelingFilter): Promise<Refueling[]> {
    const query = this.withRelations().orderBy('refueling.refueledAt', 'DESC');
    if (filter.vehicleId !== undefined) {
      query.andWhere('refueling.vehicleId = :vehicleId', { vehicleId: filter.vehicleId });
    }
    if (filter.driverId !== undefined) {
      query.andWhere('refueling.driverId = :driverId', { driverId: filter.driverId });
    }
    const tz = BUSINESS_TIME_ZONE;
    if (filter.from !== undefined) {
      query.andWhere(`refueling.refueledAt >= (CAST(:from AS date)::timestamp AT TIME ZONE :tz)`, {
        from: filter.from,
        tz,
      });
    }
    if (filter.to !== undefined) {
      query.andWhere(
        `refueling.refueledAt < ((CAST(:to AS date) + 1)::timestamp AT TIME ZONE :tz)`,
        { to: filter.to, tz },
      );
    }
    return query.getMany();
  }

  async findById(id: string): Promise<Refueling | null> {
    return this.withRelations().where('refueling.id = :id', { id }).getOne();
  }

  /** Grava o abastecimento e avança o hodômetro do veículo na mesma transação. */
  async create(refueling: NewRefueling): Promise<string> {
    return this.dataSource.transaction(async (manager) => {
      const saved = await manager.save(manager.create(Refueling, refueling));
      await manager.update(
        Vehicle,
        { id: refueling.vehicleId },
        { odometerKm: refueling.odometerKm },
      );
      return saved.id;
    });
  }

  private withRelations(): SelectQueryBuilder<Refueling> {
    return this.repository
      .createQueryBuilder('refueling')
      .innerJoinAndSelect('refueling.route', 'route')
      .innerJoinAndSelect('refueling.vehicle', 'vehicle')
      .innerJoinAndSelect('refueling.driver', 'driver')
      .innerJoinAndSelect('driver.user', 'driverUser');
  }
}
