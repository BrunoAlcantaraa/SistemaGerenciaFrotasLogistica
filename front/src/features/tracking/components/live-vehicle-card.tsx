import { Crosshair } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { formatTime } from '@/lib/format';
import type { LiveVehicle } from '../schemas/tracking-schema';
import { SignalBadge } from './signal-badge';

type LiveVehicleCardProps = {
  vehicle: LiveVehicle;
  now: number;
  isSelected: boolean;
  onSelect: () => void;
};

export function LiveVehicleCard({
  vehicle,
  now,
  isSelected,
  onSelect,
}: LiveVehicleCardProps): ReactElement {
  const { nextDelivery, position } = vehicle;
  return (
    <li
      className={`flex flex-col gap-2 rounded-xl border bg-surface p-4 ${isSelected ? 'border-primary' : 'border-border'}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="flex flex-col">
          <span className="font-mono font-semibold text-foreground">{vehicle.vehicle.plate}</span>
          <span className="text-xs text-muted">{vehicle.driverName}</span>
        </span>
        <SignalBadge position={vehicle.position} now={now} />
      </div>
      <span className="text-sm text-foreground">
        <Link href={`/rotas/${vehicle.routeId}`} className="font-mono text-primary hover:underline">
          {vehicle.routeCode}
        </Link>{' '}
        · {vehicle.completed}/{vehicle.total} entregas
        {position?.speedKmh === null || position === null
          ? ''
          : ` · ${Math.round(position.speedKmh)} km/h`}
      </span>
      {nextDelivery === null ? (
        <span className="text-xs text-muted">Sem entregas pendentes</span>
      ) : (
        <span className={`text-xs ${nextDelivery.isLate ? 'text-warning' : 'text-muted'}`}>
          Próxima: {nextDelivery.recipient} até {formatTime(nextDelivery.dueAt)}
          {nextDelivery.isLate ? ' (atrasada)' : ''}
        </span>
      )}
      {position === null ? null : (
        <button
          type="button"
          onClick={onSelect}
          className="inline-flex w-fit cursor-pointer items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          <Crosshair aria-hidden="true" className="size-3.5" />
          Ver no mapa
        </button>
      )}
    </li>
  );
}
