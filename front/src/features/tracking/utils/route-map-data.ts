import type { MapLine, MapMarker, MapMarkerTone, MapPoint } from '@/components/ui/map-view';
import type { Position } from '../schemas/tracking-schema';

export type RouteMapStop = {
  id: string;
  sequence: number;
  recipient: string;
  latitude: number;
  longitude: number;
  status: 'pending' | 'completed' | 'cancelled';
  isLate: boolean;
};

export type RouteMapOrigin = { name: string; latitude: number; longitude: number };

function stopTone(stop: RouteMapStop): MapMarkerTone {
  if (stop.status === 'completed') return 'success';
  if (stop.status === 'cancelled') return 'danger';
  return stop.isLate ? 'warning' : 'neutral';
}

/** Origem, entregas numeradas e, se houver trajeto, o veículo na última posição. */
export function routeMarkers(
  origin: RouteMapOrigin,
  stops: readonly RouteMapStop[],
  trail: readonly Position[],
): MapMarker[] {
  const markers: MapMarker[] = [
    {
      id: 'origin',
      position: [origin.latitude, origin.longitude],
      label: 'CD',
      tone: 'primary',
      title: origin.name,
    },
    ...stops.map((stop) => ({
      id: stop.id,
      position: [stop.latitude, stop.longitude] satisfies MapPoint,
      label: String(stop.sequence),
      tone: stopTone(stop),
      title: `${stop.sequence}. ${stop.recipient}`,
    })),
  ];
  const last = trail.at(-1);
  if (last !== undefined) {
    markers.push({
      id: 'vehicle',
      position: [last.latitude, last.longitude],
      label: '▲',
      tone: 'vehicle',
      title: 'Posição atual do veículo',
    });
  }
  return markers;
}

/** Plano (tracejado, origem → entregas em ordem) e o trajeto real percorrido. */
export function routeLines(
  origin: RouteMapOrigin,
  stops: readonly RouteMapStop[],
  trail: readonly Position[],
): MapLine[] {
  const planned: MapPoint[] = [
    [origin.latitude, origin.longitude],
    ...stops.map((stop): MapPoint => [stop.latitude, stop.longitude]),
  ];
  const lines: MapLine[] = [{ id: 'planned', points: planned, tone: 'muted', dashed: true }];
  if (trail.length > 1) {
    lines.push({
      id: 'trail',
      points: trail.map((point): MapPoint => [point.latitude, point.longitude]),
      tone: 'primary',
    });
  }
  return lines;
}
