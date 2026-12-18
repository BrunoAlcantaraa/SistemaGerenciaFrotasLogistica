import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository, type SelectQueryBuilder } from 'typeorm';
import { Vehicle } from '../vehicles/entities/vehicle.entity.js';
import type { VehicleStatus } from '../vehicles/vehicle-status.js';
import { Maintenance, type NewMaintenance } from './entities/maintenance.entity.js';
import { type NewServiceRecord, ServiceRecord } from './entities/service-record.entity.js';
import type { MaintenanceStatus } from './maintenance-status.js';

export type MaintenanceFilter = {
  status?: MaintenanceStatus | undefined;
  vehicleId?: string | undefined;
};

type Lifecycle = Pick<Maintenance, 'status' | 'startedAt' | 'finishedAt'>;

@Injectable()
export class MaintenancesRepository {
  constructor(
    @InjectRepository(Maintenance) private readonly repository: Repository<Maintenance>,
    private readonly dataSource: DataSource,
  ) {}

  findAll({ status, vehicleId }: MaintenanceFilter): Promise<Maintenance[]> {
    const query = this.withRelations()
      .orderBy('maintenance.scheduledOn', 'DESC')
      .addOrderBy('maintenance.createdAt', 'DESC');
    if (status !== undefined) query.andWhere('maintenance.status = :status', { status });
    if (vehicleId !== undefined)
      query.andWhere('maintenance.vehicleId = :vehicleId', { vehicleId });
    return query.getMany();
  }

  findById(id: string): Promise<Maintenance | null> {
    return this.withRelations().where('maintenance.id = :id', { id }).getOne();
  }

  async create(maintenance: NewMaintenance): Promise<string> {
    const saved = await this.repository.save(this.repository.create(maintenance));
    return saved.id;
  }

  /** Muda o status da manutenção e o do veículo juntos (em manutenção ↔ ativo). */
  async saveLifecycle(
    id: string,
    vehicleId: string,
    lifecycle: Lifecycle,
    vehicleStatus: VehicleStatus,
  ): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      await manager.update(Maintenance, { id }, lifecycle);
      await manager.update(Vehicle, { id: vehicleId }, { status: vehicleStatus });
    });
  }

  async addService(service: NewServiceRecord): Promise<void> {
    await this.dataSource.getRepository(ServiceRecord).insert(service);
  }

  private withRelations(): SelectQueryBuilder<Maintenance> {
    return this.repository
      .createQueryBuilder('maintenance')
      .innerJoinAndSelect('maintenance.vehicle', 'vehicle')
      .leftJoinAndSelect('maintenance.services', 'service')
      .leftJoinAndSelect('service.mechanic', 'mechanic');
  }
}
