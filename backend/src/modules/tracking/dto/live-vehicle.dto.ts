import { isDeliveryLate, routeCodeOf } from '../../routes/delivery-timing.js';
import type { Route } from '../../routes/entities/route.entity.js';
import { DeliveryStatus } from '../../routes/route-status.js';
import type { Position } from '../entities/position.entity.js';
import { PositionResponseDto } from './position-response.dto.js';

type NextDelivery = { recipient: string; address: string; dueAt: Date; isLate: boolean };

/** Veículo em rota no mapa de acompanhamento: rota, motorista, próxima entrega e última posição. */
export class LiveVehicleDto {
  readonly routeId: string;
  readonly routeCode: string;
  readonly vehicle: { id: string; plate: string; model: string };
  readonly driverName: string;
  readonly completed: number;
  readonly total: number;
  readonly nextDelivery: NextDelivery | null;
  /** null quando o motorista ainda não enviou nenhuma posição. */
  readonly position: PositionResponseDto | null;

  constructor(route: Route, position: Position | undefined, now: Date) {
    const pending = [...route.deliveries]
      .filter((delivery) => delivery.status === DeliveryStatus.Pending)
      .sort((a, b) => a.sequence - b.sequence);
    const next = pending[0];
    this.routeId = route.id;
    this.routeCode = routeCodeOf(route.number);
    this.vehicle = { id: route.vehicle.id, plate: route.vehicle.plate, model: route.vehicle.model };
    this.driverName = route.driver.user.name;
    this.completed = route.deliveries.filter((d) => d.status === DeliveryStatus.Completed).length;
    this.total = route.deliveries.length;
    this.nextDelivery =
      next === undefined
        ? null
        : {
            recipient: next.recipient,
            address: next.address,
            dueAt: next.dueAt,
            isLate: isDeliveryLate(next, now),
          };
    this.position = position === undefined ? null : new PositionResponseDto(position);
  }
}
