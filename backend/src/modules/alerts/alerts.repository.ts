import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { FleetDocument } from '../documents/entities/fleet-document.entity.js';
import { Driver } from '../drivers/entities/driver.entity.js';
import { Vehicle } from '../vehicles/entities/vehicle.entity.js';
import { VehicleStatus } from '../vehicles/vehicle-status.js';

/**
 * Só o que pode gerar alerta: o filtro de data fica no banco (vence até `limit`), e o service
 * decide a gravidade. Veículo inativo e motorista desativado não geram alerta.
 */
@Injectable()
export class AlertsRepository {
  constructor(
    @InjectRepository(Vehicle) private readonly vehicles: Repository<Vehicle>,
    @InjectRepository(Driver) private readonly drivers: Repository<Driver>,
    @InjectRepository(FleetDocument) private readonly documents: Repository<FleetDocument>,
  ) {}

  vehiclesDue(limit: string, kmWarning: number): Promise<Vehicle[]> {
    return this.vehicles
      .createQueryBuilder('vehicle')
      .where('vehicle.status != :inactive', { inactive: VehicleStatus.Inactive })
      .andWhere(
        new Brackets((due) => {
          due
            .where('vehicle.insuranceExpiresOn <= :limit')
            .orWhere('vehicle.licensingExpiresOn <= :limit')
            .orWhere('vehicle.nextRevisionOn <= :limit')
            .orWhere('vehicle.odometerKm >= vehicle.nextRevisionKm - :kmWarning');
        }),
      )
      .setParameters({ limit, kmWarning })
      .getMany();
  }

  driversDue(limit: string): Promise<Driver[]> {
    return this.drivers
      .createQueryBuilder('driver')
      .innerJoinAndSelect('driver.user', 'user')
      .where('user.isActive = true')
      .andWhere('driver.licenseExpiresOn <= :limit', { limit })
      .getMany();
  }

  documentsDue(limit: string): Promise<FleetDocument[]> {
    return this.documents
      .createQueryBuilder('document')
      .leftJoinAndSelect('document.vehicle', 'vehicle')
      .leftJoinAndSelect('document.driver', 'driver')
      .leftJoinAndSelect('driver.user', 'driverUser')
      .where('document.expiresOn <= :limit', { limit })
      .andWhere('(vehicle.id IS NULL OR vehicle.status != :inactive)', {
        inactive: VehicleStatus.Inactive,
      })
      .andWhere('(driver.id IS NULL OR driverUser.isActive = true)')
      .getMany();
  }
}
