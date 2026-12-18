import type { Delivery, Route } from '@/features/routes';

type RouteDay = Pick<Route, 'status' | 'plannedOn'>;
type DeliveryStop = Pick<Delivery, 'status' | 'sequence'>;

/**
 * A rota que importa para o motorista agora: a em andamento; senão, a planejada para hoje; senão,
 * a próxima planejada. Rotas passadas, concluídas ou canceladas não entram.
 */
export function pickCurrentRoute<T extends RouteDay>(
  routes: readonly T[],
  today: string,
): T | undefined {
  const inProgress = routes.find((route) => route.status === 'in_progress');
  if (inProgress !== undefined) return inProgress;
  return routes
    .filter((route) => route.status === 'planned' && route.plannedOn >= today)
    .sort((a, b) => a.plannedOn.localeCompare(b.plannedOn))
    .at(0);
}

/** Primeira entrega pendente na ordem de visita. */
export function nextDelivery<T extends DeliveryStop>(deliveries: readonly T[]): T | undefined {
  return deliveries
    .filter((delivery) => delivery.status === 'pending')
    .sort((a, b) => a.sequence - b.sequence)
    .at(0);
}
