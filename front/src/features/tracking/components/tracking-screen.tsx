'use client';

import { Truck } from 'lucide-react';
import { useState, type ReactElement } from 'react';
import { AsyncContent } from '@/components/ui/async-content';
import { LazyMapView } from '@/components/ui/lazy-map-view';
import type { MapPoint } from '@/components/ui/map-view';
import { PageHeader } from '@/components/ui/page-header';
import { useNow } from '@/lib/use-now';
import { useLiveFleet } from '../hooks/use-live-fleet';
import { fleetFitKey, liveMarkers, positionOf } from '../utils/live-markers';
import { LiveVehicleCard } from './live-vehicle-card';

// RF5: veículos em rota no mapa, com polling a cada 10 s.
export function TrackingScreen(): ReactElement {
  const live = useLiveFleet();
  const [selected, setSelected] = useState<{ routeId: string; point: MapPoint } | undefined>(
    undefined,
  );
  const vehicles = live.data ?? [];
  const now = useNow(1000);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Rastreamento" subtitle="Veículos em rota · atualiza a cada 10 segundos" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="h-[60vh] min-h-80 overflow-hidden rounded-2xl border border-border">
          <LazyMapView
            markers={liveMarkers(vehicles)}
            fitKey={fleetFitKey(vehicles)}
            focus={selected?.point}
            className="size-full"
          />
        </div>
        <AsyncContent
          data={live.data}
          error={live.error}
          onRetry={live.reload}
          errorMessage="Não foi possível carregar as posições."
          empty={{
            icon: Truck,
            title: 'Nenhum veículo em rota',
            description: 'Quando um motorista iniciar a rota, ele aparece aqui.',
          }}
        >
          {(list) => (
            <ul className="flex flex-col gap-3" aria-label="Veículos em rota">
              {list.map((vehicle) => (
                <LiveVehicleCard
                  key={vehicle.routeId}
                  vehicle={vehicle}
                  now={now}
                  isSelected={selected?.routeId === vehicle.routeId}
                  onSelect={() => {
                    const point = positionOf(vehicle);
                    if (point !== undefined) setSelected({ routeId: vehicle.routeId, point });
                  }}
                />
              ))}
            </ul>
          )}
        </AsyncContent>
      </div>
    </div>
  );
}
