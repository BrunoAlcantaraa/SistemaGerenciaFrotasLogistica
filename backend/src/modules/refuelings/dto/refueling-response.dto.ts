import { routeCodeOf } from '../../routes/delivery-timing.js';
import type { Refueling } from '../entities/refueling.entity.js';

export class RefuelingResponseDto {
  readonly id: string;
  readonly routeId: string;
  readonly routeCode: string;
  readonly vehicle: { id: string; plate: string };
  readonly driverName: string;
  readonly liters: number;
  readonly totalCents: number;
  /** Preço por litro, em centavos, arredondado. */
  readonly pricePerLiterCents: number;
  readonly odometerKm: number;
  readonly station: string;
  readonly refueledAt: Date;

  /** Espera o abastecimento com rota, veículo e motorista (e usuário). */
  constructor(refueling: Refueling) {
    this.id = refueling.id;
    this.routeId = refueling.routeId;
    this.routeCode = routeCodeOf(refueling.route.number);
    this.vehicle = { id: refueling.vehicle.id, plate: refueling.vehicle.plate };
    this.driverName = refueling.driver.user.name;
    this.liters = refueling.liters;
    this.totalCents = refueling.totalCents;
    this.pricePerLiterCents = Math.round(refueling.totalCents / refueling.liters);
    this.odometerKm = refueling.odometerKm;
    this.station = refueling.station;
    this.refueledAt = refueling.refueledAt;
  }
}
