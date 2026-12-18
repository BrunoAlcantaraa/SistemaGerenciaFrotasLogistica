import type { MapMarker, MapPoint } from '@/components/ui/map-view';
import type { LiveVehicle } from '../schemas/tracking-schema';

export function positionOf(vehicle: LiveVehicle): MapPoint | undefined {
  return vehicle.position === null
    ? undefined
    : [vehicle.position.latitude, vehicle.position.longitude];
}

/** Um pino por veículo que já enviou posição (os sem sinal ficam só na lista). */
export function liveMarkers(vehicles: readonly LiveVehicle[]): MapMarker[] {
  return vehicles.flatMap((vehicle) => {
    const position = positionOf(vehicle);
    if (position === undefined) return [];
    return [
      {
        id: vehicle.routeId,
        position,
        label: vehicle.vehicle.plate.slice(0, 3),
        tone: 'vehicle' as const,
        title: `${vehicle.vehicle.plate} · ${vehicle.driverName} · ${vehicle.routeCode}`,
      },
    ];
  });
}

/** Muda quando entra ou sai um veículo do mapa: só aí o mapa reenquadra. */
export function fleetFitKey(vehicles: readonly LiveVehicle[]): string {
  return vehicles
    .filter((vehicle) => vehicle.position !== null)
    .map((vehicle) => vehicle.routeId)
    .sort()
    .join(',');
}
