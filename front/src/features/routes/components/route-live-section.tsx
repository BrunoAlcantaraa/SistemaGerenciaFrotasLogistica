'use client';

import type { ReactElement } from 'react';
import { RefuelingCard } from '@/features/refuelings';
import { LocationShareCard, RouteMap } from '@/features/tracking';
import type { Route } from '../schemas/route-schema';
import type { RouteViewer } from '../utils/route-permissions';

type RouteLiveSectionProps = { route: Route; viewer: RouteViewer };

// Mapa da rota (plano + trajeto) e, para o motorista em rota, localização (RF5) e abastecimento (RF7).
export function RouteLiveSection({ route, viewer }: RouteLiveSectionProps): ReactElement {
  const isLive = route.status === 'in_progress';
  const isDriving = viewer === 'driver' && isLive;
  return (
    <section aria-label="Mapa da rota" className="flex flex-col gap-3">
      {isDriving ? <LocationShareCard /> : null}
      {isDriving ? <RefuelingCard /> : null}
      <RouteMap
        routeId={route.id}
        origin={route.origin}
        stops={route.deliveries.map((delivery) => ({
          id: delivery.id,
          sequence: delivery.sequence,
          recipient: delivery.recipient,
          latitude: delivery.latitude,
          longitude: delivery.longitude,
          status: delivery.status,
          isLate: delivery.isLate,
        }))}
        isLive={isLive}
      />
    </section>
  );
}
