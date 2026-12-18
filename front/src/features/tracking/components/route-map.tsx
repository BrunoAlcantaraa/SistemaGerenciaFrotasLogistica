'use client';

import type { ReactElement } from 'react';
import { LazyMapView } from '@/components/ui/lazy-map-view';
import { useAsync } from '@/lib/use-async';
import { usePolling } from '@/lib/use-polling';
import { getRouteTrail } from '../services/tracking-service';
import { POLL_INTERVAL_MS } from '../utils/polling';
import {
  routeLines,
  routeMarkers,
  type RouteMapOrigin,
  type RouteMapStop,
} from '../utils/route-map-data';

type RouteMapProps = {
  routeId: string;
  origin: RouteMapOrigin;
  stops: readonly RouteMapStop[];
  // Rota em andamento: o trajeto é consultado a cada 10 s.
  isLive: boolean;
};

export function RouteMap({ routeId, origin, stops, isLive }: RouteMapProps): ReactElement {
  const trail = useAsync(() => getRouteTrail(routeId));
  usePolling(trail.reload, POLL_INTERVAL_MS, isLive);
  const points = trail.data ?? [];
  return (
    <div className="h-80 overflow-hidden rounded-2xl border border-border md:h-96">
      <LazyMapView
        markers={routeMarkers(origin, stops, points)}
        lines={routeLines(origin, stops, points)}
        fitKey={routeId}
        className="size-full"
      />
    </div>
  );
}
