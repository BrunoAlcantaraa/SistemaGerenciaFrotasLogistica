import { routeCodeOf } from '../delivery-timing.js';
import type { Route } from '../entities/route.entity.js';
import { DeliveryStatus, type RouteStatus } from '../route-status.js';
import { DeliveryResponseDto } from './delivery-response.dto.js';

type RouteOrigin = {
  id: string;
  name: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
};
type RouteVehicle = { id: string; plate: string; brand: string; model: string };
type RouteDriver = { id: string; name: string; phone: string | null };
type RouteSummary = {
  total: number;
  pending: number;
  completed: number;
  cancelled: number;
  late: number;
};

export class RouteResponseDto {
  readonly id: string;
  readonly code: string;
  readonly plannedOn: string;
  readonly status: RouteStatus;
  readonly startedAt: Date | null;
  readonly finishedAt: Date | null;
  readonly origin: RouteOrigin;
  readonly vehicle: RouteVehicle;
  readonly driver: RouteDriver;
  readonly deliveries: DeliveryResponseDto[];
  readonly summary: RouteSummary;

  /** Espera a rota carregada com origem, veículo, motorista (e usuário) e entregas. */
  constructor(route: Route, now: Date) {
    const { origin, vehicle, driver } = route;
    this.id = route.id;
    this.code = routeCodeOf(route.number);
    this.plannedOn = route.plannedOn;
    this.status = route.status;
    this.startedAt = route.startedAt;
    this.finishedAt = route.finishedAt;
    this.origin = {
      id: origin.id,
      name: origin.name,
      city: origin.city,
      state: origin.state,
      latitude: origin.latitude,
      longitude: origin.longitude,
    };
    this.vehicle = {
      id: vehicle.id,
      plate: vehicle.plate,
      brand: vehicle.brand,
      model: vehicle.model,
    };
    this.driver = { id: driver.id, name: driver.user.name, phone: driver.user.phone };
    this.deliveries = [...route.deliveries]
      .sort((a, b) => a.sequence - b.sequence)
      .map((delivery) => new DeliveryResponseDto(delivery, now));
    this.summary = summarize(this.deliveries);
  }
}

function summarize(deliveries: readonly DeliveryResponseDto[]): RouteSummary {
  const count = (status: DeliveryStatus): number =>
    deliveries.filter((delivery) => delivery.status === status).length;
  return {
    total: deliveries.length,
    pending: count(DeliveryStatus.Pending),
    completed: count(DeliveryStatus.Completed),
    cancelled: count(DeliveryStatus.Cancelled),
    late: deliveries.filter((delivery) => delivery.isLate).length,
  };
}
