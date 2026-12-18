'use client';

import { latLngBounds } from 'leaflet';
import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import type { MapPoint } from './map-view';

type MapFramingProps = {
  points: readonly MapPoint[];
  fitKey: string;
  focus?: MapPoint | undefined;
};

const FOCUS_ZOOM = 13;

// Enquadra os pontos quando o conjunto muda (fitKey), não a cada posição nova do polling;
// e centraliza no ponto escolhido (focus).
export function MapFraming({ points, fitKey, focus }: MapFramingProps): null {
  const map = useMap();
  const pointsRef = useRef(points);

  useEffect(() => {
    pointsRef.current = points;
  });

  useEffect(() => {
    const current = pointsRef.current;
    const [first] = current;
    if (current.length === 1 && first !== undefined) map.setView(first, FOCUS_ZOOM);
    if (current.length > 1) map.fitBounds(latLngBounds([...current]), { padding: [40, 40] });
  }, [fitKey, map]);

  useEffect(() => {
    if (focus !== undefined) map.setView(focus, FOCUS_ZOOM);
  }, [focus, map]);

  return null;
}
