import { addDays } from '../../common/dates/add-days.js';
import { Vehicle } from '../../modules/vehicles/entities/vehicle.entity.js';
import { VehicleStatus } from '../../modules/vehicles/vehicle-status.js';
import { VehicleType } from '../../modules/vehicles/vehicle-type.js';
import type { SeedScope } from './seed-context.js';

type SeedVehicle = {
  plate: string;
  brand: string;
  model: string;
  year: number;
  type: VehicleType;
  capacityKg: number;
  odometerKm: number;
  status?: VehicleStatus;
  /** Dias até o vencimento do seguro e do licenciamento e até a próxima revisão. */
  insuranceInDays: number;
  licensingInDays: number;
  revisionInDays: number;
};

const VEHICLES: readonly SeedVehicle[] = [
  {
    plate: 'BRA2E19',
    brand: 'Volvo',
    model: 'FH 540',
    year: 2022,
    type: VehicleType.SemiTrailer,
    capacityKg: 30000,
    odometerKm: 182340,
    insuranceInDays: 200,
    licensingInDays: 120,
    revisionInDays: 45,
  },
  {
    plate: 'RIO4A21',
    brand: 'Mercedes-Benz',
    model: 'Atego 2430',
    year: 2021,
    type: VehicleType.Truck,
    capacityKg: 14000,
    odometerKm: 95410,
    insuranceInDays: 15,
    licensingInDays: 90,
    revisionInDays: 10,
  },
  {
    plate: 'PRN3C45',
    brand: 'Volkswagen',
    model: 'Delivery 11.180',
    year: 2023,
    type: VehicleType.Truck,
    capacityKg: 7000,
    odometerKm: 40220,
    insuranceInDays: 300,
    licensingInDays: -5,
    revisionInDays: 120,
  },
  {
    plate: 'CAS7B88',
    brand: 'Fiat',
    model: 'Ducato Cargo',
    year: 2024,
    type: VehicleType.Van,
    capacityKg: 1500,
    odometerKm: 21890,
    insuranceInDays: 250,
    licensingInDays: 200,
    revisionInDays: 60,
  },
  {
    plate: 'FOZ1D02',
    brand: 'Renault',
    model: 'Master Furgão',
    year: 2020,
    type: VehicleType.Van,
    capacityKg: 1600,
    odometerKm: 133050,
    insuranceInDays: 180,
    licensingInDays: 150,
    revisionInDays: -3,
  },
  {
    plate: 'HEL9F31',
    brand: 'Fiat',
    model: 'Strada',
    year: 2019,
    type: VehicleType.Car,
    capacityKg: 650,
    odometerKm: 156700,
    status: VehicleStatus.Inactive,
    insuranceInDays: 60,
    licensingInDays: 40,
    revisionInDays: 30,
  },
];

export async function seedVehicles({ manager, today }: SeedScope): Promise<Vehicle[]> {
  const vehicles: Vehicle[] = [];
  for (const { insuranceInDays, licensingInDays, revisionInDays, ...vehicle } of VEHICLES) {
    vehicles.push(
      await manager.save(
        manager.create(Vehicle, {
          ...vehicle,
          insuranceExpiresOn: addDays(today, insuranceInDays),
          licensingExpiresOn: addDays(today, licensingInDays),
          nextRevisionOn: addDays(today, revisionInDays),
          nextRevisionKm: Math.ceil((vehicle.odometerKm + 10_000) / 10_000) * 10_000,
        }),
      ),
    );
  }
  return vehicles;
}
