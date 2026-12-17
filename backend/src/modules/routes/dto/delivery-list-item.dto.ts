import { routeCodeOf } from '../delivery-timing.js';
import type { Delivery } from '../entities/delivery.entity.js';
import type { RouteStatus } from '../route-status.js';
import { DeliveryResponseDto } from './delivery-response.dto.js';

/** Entrega na listagem geral (RF6): leva o código, a data e o motorista da rota. */
export class DeliveryListItemDto extends DeliveryResponseDto {
  readonly routeCode: string;
  readonly routeStatus: RouteStatus;
  readonly plannedOn: string;
  readonly driverName: string;
  readonly vehiclePlate: string;

  /** Espera a entrega carregada com a rota, o motorista (e usuário) e o veículo. */
  constructor(delivery: Delivery, now: Date) {
    super(delivery, now);
    this.routeCode = routeCodeOf(delivery.route.number);
    this.routeStatus = delivery.route.status;
    this.plannedOn = delivery.route.plannedOn;
    this.driverName = delivery.route.driver.user.name;
    this.vehiclePlate = delivery.route.vehicle.plate;
  }
}
