'use client';

import type { ReactElement } from 'react';
import { LocationShareCard, RouteMap } from '@/features/tracking';
import type { Route } from '../schemas/route-schema';
import type { RouteViewer } from '../utils/route-permissions';

type RouteLiveSectionProps = { route: Route; viewer: RouteViewer };

// Mapa da rota (plano + trajeto) e, para o motorista em rota, o envio da localização (RF5).
export function RouteLiveSection({ route, viewer }: RouteLiveSectionProps): ReactElement {
  const isLive = route.status === 'in_progress';
  return (
    <section aria-label="Mapa da rota" className="flex flex-col gap-3">
      {viewer === 'driver' && isLive ? <LocationShareCard /> : null}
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
