import { parseDecimal } from '@/lib/coordinates';
import { fromDateTimeLocal, toDateTimeLocal } from '@/lib/date-time-local';
import { emptyDelivery, type RouteFormValues } from '../schemas/route-form-schema';
import type { Route } from '../schemas/route-schema';
import type { RoutePayload } from '../services/routes-service';

export function newRouteFormValues(today: string): RouteFormValues {
  return {
    originId: '',
    vehicleId: '',
    driverId: '',
    plannedOn: today,
    deliveries: [emptyDelivery(today)],
  };
}

export function routeToFormValues(route: Route): RouteFormValues {
  return {
    originId: route.origin.id,
    vehicleId: route.vehicle.id,
    driverId: route.driver.id,
    plannedOn: route.plannedOn,
    deliveries: route.deliveries.map((delivery) => ({
      recipient: delivery.recipient,
      address: delivery.address,
      latitude: String(delivery.latitude),
      longitude: String(delivery.longitude),
      dueAt: toDateTimeLocal(delivery.dueAt),
    })),
  };
}

// A ordem do array é a ordem de visita.
export function toRoutePayload(values: RouteFormValues): RoutePayload {
  return {
    originId: values.originId,
    vehicleId: values.vehicleId,
    driverId: values.driverId,
    plannedOn: values.plannedOn,
    deliveries: values.deliveries.map((delivery) => ({
      recipient: delivery.recipient.trim(),
      address: delivery.address.trim(),
      latitude: parseDecimal(delivery.latitude),
      longitude: parseDecimal(delivery.longitude),
      dueAt: fromDateTimeLocal(delivery.dueAt),
    })),
  };
}
