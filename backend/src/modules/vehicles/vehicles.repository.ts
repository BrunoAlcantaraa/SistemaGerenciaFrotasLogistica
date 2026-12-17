import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { containsPattern } from '../../common/database/escape-like.js';
import { type NewVehicle, Vehicle, type VehicleChanges } from './entities/vehicle.entity.js';
import type { VehicleStatus } from './vehicle-status.js';
import type { VehicleType } from './vehicle-type.js';

export type VehicleFilter = {
  search?: string | undefined;
  status?: VehicleStatus | undefined;
  type?: VehicleType | undefined;
};

@Injectable()
export class VehiclesRepository {
  constructor(@InjectRepository(Vehicle) private readonly repository: Repository<Vehicle>) {}

  findAll({ search, status, type }: VehicleFilter): Promise<Vehicle[]> {
    const query = this.repository.createQueryBuilder('vehicle').orderBy('vehicle.plate', 'ASC');
    if (status !== undefined) query.andWhere('vehicle.status = :status', { status });
    if (type !== undefined) query.andWhere('vehicle.type = :type', { type });
    if (search !== undefined && search.trim() !== '') {
      const term = containsPattern(search.trim());
      query.andWhere(
        new Brackets((where) => {
          where
            .where('vehicle.plate ILIKE :term', { term })
            .orWhere('vehicle.brand ILIKE :term', { term })
            .orWhere('vehicle.model ILIKE :term', { term });
        }),
      );
    }
    return query.getMany();
  }

  findById(id: string): Promise<Vehicle | null> {
    return this.repository.findOneBy({ id });
  }

  create(vehicle: NewVehicle): Promise<Vehicle> {
    return this.repository.save(this.repository.create(vehicle));
  }

  update(vehicle: Vehicle, changes: VehicleChanges): Promise<Vehicle> {
    return this.repository.save(this.repository.merge(vehicle, changes));
  }
}
