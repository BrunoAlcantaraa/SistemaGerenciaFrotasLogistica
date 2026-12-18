'use client';

import 'leaflet/dist/leaflet.css';
import { divIcon, type DivIcon } from 'leaflet';
import type { ReactElement, ReactNode } from 'react';
import { MapContainer, Marker, Polyline, Popup, TileLayer } from 'react-leaflet';
import { cn } from '@/lib/cn';
import { MapFraming } from './map-framing';

export type MapPoint = [latitude: number, longitude: number];

export type MapMarkerTone = 'primary' | 'success' | 'warning' | 'danger' | 'neutral' | 'vehicle';

export type MapMarker = {
  id: string;
  position: MapPoint;
  // Texto curto dentro do pino (número da entrega, inicial).
  label: string;
  tone: MapMarkerTone;
  title: string;
  popup?: ReactNode;
};

export type MapLine = {
  id: string;
  points: readonly MapPoint[];
  tone: 'primary' | 'muted';
  dashed?: boolean;
};

export type MapViewProps = {
  markers: readonly MapMarker[];
  lines?: readonly MapLine[] | undefined;
  // Quando muda, o mapa reenquadra todos os pontos (ex.: lista de veículos mudou).
  fitKey: string;
  // Ponto para centralizar (ex.: veículo escolhido na lista).
  focus?: MapPoint | undefined;
  className?: string | undefined;
};

/** Cria um contexto de empilhamento próprio para o mapa (ver o comentário no MapContainer). */
export const MAP_STACKING_CLASS = 'isolate';

// Centro do oeste do Paraná, usado só antes do primeiro enquadramento.
const DEFAULT_CENTER: MapPoint = [-24.95, -53.9];

function pinIcon(marker: MapMarker): DivIcon {
  const label = marker.label.replace(/[<>&"]/g, '');
  return divIcon({
    className: '',
    html: `<span class="map-pin map-pin--${marker.tone}">${label}</span>`,
    iconSize: marker.tone === 'vehicle' ? [36, 36] : [28, 28],
    iconAnchor: marker.tone === 'vehicle' ? [18, 18] : [14, 14],
  });
}

// Mapa com tiles do OpenStreetMap (gratuito, sem chave). Carregue via LazyMapView: o Leaflet usa window.
export function MapView({
  markers,
  lines = [],
  fitKey,
  focus,
  className,
}: MapViewProps): ReactElement {
  const points = [
    ...markers.map((marker) => marker.position),
    ...lines.flatMap((line) => line.points),
  ];
  return (
    // `isolate` prende os z-index internos do Leaflet (painéis de 400 a 1000) dentro do mapa; sem
    // isso eles passam por cima de diálogos, menu do celular e avisos, que usam z-30 a z-50.
    <MapContainer
      center={DEFAULT_CENTER}
      zoom={9}
      scrollWheelZoom
      className={cn(MAP_STACKING_CLASS, className)}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {lines.map((line) => (
        <Polyline
          key={line.id}
          positions={[...line.points]}
          pathOptions={{
            className: `map-line--${line.tone}`,
            weight: 4,
            opacity: 0.85,
            ...(line.dashed === true ? { dashArray: '6 8' } : {}),
          }}
        />
      ))}
      {markers.map((marker) => (
        <Marker
          key={marker.id}
          position={marker.position}
          icon={pinIcon(marker)}
          title={marker.title}
        >
          {marker.popup === undefined ? null : <Popup>{marker.popup}</Popup>}
        </Marker>
      ))}
      <MapFraming points={points} fitKey={fitKey} focus={focus} />
    </MapContainer>
  );
}
