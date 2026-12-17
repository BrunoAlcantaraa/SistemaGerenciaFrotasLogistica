import type { LicenseCategory } from '../../../common/types/license-category.js';
import type { Vehicle } from '../entities/vehicle.entity.js';
import type { VehicleStatus } from '../vehicle-status.js';
import { REQUIRED_LICENSE, type VehicleType } from '../vehicle-type.js';

export class VehicleResponseDto {
  readonly id: string;
  readonly plate: string;
  readonly brand: string;
  readonly model: string;
  readonly year: number;
  readonly type: VehicleType;
  readonly requiredLicenseCategory: LicenseCategory;
  readonly capacityKg: number;
  readonly odometerKm: number;
  readonly status: VehicleStatus;
  readonly insuranceExpiresOn: string;
  readonly licensingExpiresOn: string;
  readonly nextRevisionOn: string | null;
  readonly nextRevisionKm: number | null;

  constructor(vehicle: Vehicle) {
    this.id = vehicle.id;
    this.plate = vehicle.plate;
    this.brand = vehicle.brand;
    this.model = vehicle.model;
    this.year = vehicle.year;
    this.type = vehicle.type;
    this.requiredLicenseCategory = REQUIRED_LICENSE[vehicle.type];
    this.capacityKg = vehicle.capacityKg;
    this.odometerKm = vehicle.odometerKm;
    this.status = vehicle.status;
    this.insuranceExpiresOn = vehicle.insuranceExpiresOn;
    this.licensingExpiresOn = vehicle.licensingExpiresOn;
    this.nextRevisionOn = vehicle.nextRevisionOn;
    this.nextRevisionKm = vehicle.nextRevisionKm;
  }
}
