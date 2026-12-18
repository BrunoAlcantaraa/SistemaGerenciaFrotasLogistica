import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { licenseCovers } from '../../common/types/license-category.js';
import { DistributionCentersService } from '../distribution-centers/distribution-centers.service.js';
import { DriversService } from '../drivers/drivers.service.js';
import { VehicleStatus } from '../vehicles/vehicle-status.js';
import { REQUIRED_LICENSE } from '../vehicles/vehicle-type.js';
import { VehiclesService } from '../vehicles/vehicles.service.js';
import type { RouteAssignment } from './entities/route.entity.js';

export const PAST_DATE_MESSAGE = 'A data da rota não pode estar no passado';
export const ORIGIN_INACTIVE_MESSAGE = 'O centro de distribuição está inativo';
export const VEHICLE_UNAVAILABLE_MESSAGE =
  'O veículo não está disponível (em manutenção ou inativo)';
export const DRIVER_INACTIVE_MESSAGE = 'O motorista está inativo';
export const LICENSE_EXPIRED_MESSAGE = 'A CNH do motorista estará vencida na data da rota';

/** Regras para atribuir origem, veículo e motorista a uma rota em uma data (RF3 e RF4). */
@Injectable()
export class RouteAssignmentValidator {
  constructor(
    private readonly centers: DistributionCentersService,
    private readonly vehicles: VehiclesService,
    private readonly drivers: DriversService,
  ) {}

  async validate(assignment: RouteAssignment, today: string): Promise<void> {
    if (assignment.plannedOn < today) throw new BadRequestException(PAST_DATE_MESSAGE);

    const [origin, vehicle, driver] = await Promise.all([
      this.centers.findById(assignment.originId),
      this.vehicles.findById(assignment.vehicleId),
      this.drivers.findById(assignment.driverId),
    ]);
    if (!origin.isActive) throw new ConflictException(ORIGIN_INACTIVE_MESSAGE);
    if (vehicle.status !== VehicleStatus.Active) {
      throw new ConflictException(VEHICLE_UNAVAILABLE_MESSAGE);
    }
    if (!driver.user.isActive) throw new ConflictException(DRIVER_INACTIVE_MESSAGE);
    if (driver.licenseExpiresOn < assignment.plannedOn) {
      throw new ConflictException(LICENSE_EXPIRED_MESSAGE);
    }
    const required = REQUIRED_LICENSE[vehicle.type];
    if (!licenseCovers(driver.licenseCategory, required)) {
      throw new ConflictException(
        `A CNH categoria ${driver.licenseCategory} não permite dirigir este veículo (exige ${required})`,
      );
    }
  }
}
