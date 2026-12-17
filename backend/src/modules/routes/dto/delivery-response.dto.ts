import { isDeliveryLate } from '../delivery-timing.js';
import type { Delivery } from '../entities/delivery.entity.js';
import type { DeliveryStatus } from '../route-status.js';

export class DeliveryResponseDto {
  readonly id: string;
  readonly routeId: string;
  readonly sequence: number;
  readonly recipient: string;
  readonly address: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly dueAt: Date;
  readonly status: DeliveryStatus;
  readonly completedAt: Date | null;
  readonly cancelReason: string | null;
  /** Calculado na consulta (não é gravado). */
  readonly isLate: boolean;

  constructor(delivery: Delivery, now: Date) {
    this.id = delivery.id;
    this.routeId = delivery.routeId;
    this.sequence = delivery.sequence;
    this.recipient = delivery.recipient;
    this.address = delivery.address;
    this.latitude = delivery.latitude;
    this.longitude = delivery.longitude;
    this.dueAt = delivery.dueAt;
    this.status = delivery.status;
    this.completedAt = delivery.completedAt;
    this.cancelReason = delivery.cancelReason;
    this.isLate = isDeliveryLate(delivery, now);
  }
}
