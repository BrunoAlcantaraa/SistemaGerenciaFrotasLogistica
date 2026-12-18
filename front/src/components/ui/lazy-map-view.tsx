'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from './skeleton';

// O Leaflet acessa window ao ser importado: o mapa só carrega no navegador.
export const LazyMapView = dynamic(() => import('./map-view').then((module) => module.MapView), {
  ssr: false,
  loading: () => <Skeleton className="h-full min-h-80 w-full rounded-2xl" />,
});
