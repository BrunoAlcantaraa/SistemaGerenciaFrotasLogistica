import type { Delivery, Route } from '../schemas/route-schema';

export type RouteViewer = 'planner' | 'driver';

const isOpen = (route: Route): boolean =>
  route.status === 'planned' || route.status === 'in_progress';

// Espelham as regras da API (RouteLifecycleService e DeliveriesService).
export const routeActions = {
  canEdit: (route: Route, viewer: RouteViewer): boolean =>
    viewer === 'planner' && route.status === 'planned',
  canStart: (route: Route, viewer: RouteViewer): boolean =>
    viewer === 'driver' && route.status === 'planned',
  canFinish: (route: Route): boolean => route.status === 'in_progress',
  canCancel: (route: Route, viewer: RouteViewer): boolean => viewer === 'planner' && isOpen(route),
  canCompleteDelivery: (route: Route, delivery: Delivery): boolean =>
    route.status === 'in_progress' && delivery.status === 'pending',
  canCancelDelivery: (route: Route, delivery: Delivery): boolean =>
    isOpen(route) && delivery.status === 'pending',
};
