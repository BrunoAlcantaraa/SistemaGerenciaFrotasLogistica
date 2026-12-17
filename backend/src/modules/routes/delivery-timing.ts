import { DeliveryStatus } from './route-status.js';

type DeliveryTiming = {
  status: DeliveryStatus;
  dueAt: Date;
  completedAt: Date | null;
};

/**
 * "Atrasada" não é gravada: é a pendente com prazo vencido, ou a concluída depois do prazo.
 * A mesma regra está no SQL de DeliveriesRepository (filtro `late`).
 */
export function isDeliveryLate(delivery: DeliveryTiming, now: Date): boolean {
  if (delivery.status === DeliveryStatus.Pending) {
    return delivery.dueAt.getTime() < now.getTime();
  }
  if (delivery.status === DeliveryStatus.Completed && delivery.completedAt !== null) {
    return delivery.completedAt.getTime() > delivery.dueAt.getTime();
  }
  return false;
}

/** Código exibido da rota: RT-0007. */
export function routeCodeOf(number: number): string {
  return `RT-${String(number).padStart(4, '0')}`;
}
