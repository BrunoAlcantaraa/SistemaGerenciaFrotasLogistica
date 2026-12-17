export enum RouteStatus {
  Planned = 'planned',
  InProgress = 'in_progress',
  Completed = 'completed',
  Cancelled = 'cancelled',
}

/** Rotas que ainda ocupam o veículo e o motorista no dia. */
export const OPEN_ROUTE_STATUSES: readonly RouteStatus[] = [
  RouteStatus.Planned,
  RouteStatus.InProgress,
];

export enum DeliveryStatus {
  Pending = 'pending',
  Completed = 'completed',
  Cancelled = 'cancelled',
}
