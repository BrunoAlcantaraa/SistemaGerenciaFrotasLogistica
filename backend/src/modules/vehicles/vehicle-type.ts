import { LicenseCategory } from '../../common/types/license-category.js';

export enum VehicleType {
  Motorcycle = 'motorcycle',
  Car = 'car',
  Van = 'van',
  Truck = 'truck',
  SemiTrailer = 'semi_trailer',
}

/** Categoria mínima da CNH para conduzir cada tipo (carreta exige E; caminhão, C). */
export const REQUIRED_LICENSE: Readonly<Record<VehicleType, LicenseCategory>> = {
  [VehicleType.Motorcycle]: LicenseCategory.A,
  [VehicleType.Car]: LicenseCategory.B,
  [VehicleType.Van]: LicenseCategory.B,
  [VehicleType.Truck]: LicenseCategory.C,
  [VehicleType.SemiTrailer]: LicenseCategory.E,
};
