import { Check, X } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { formatDateTime } from '@/lib/format';
import type { Delivery } from '../schemas/route-schema';
import { DeliveryStatusBadges } from './delivery-status-badges';

type DeliveryCardProps = {
  delivery: Delivery;
  canComplete: boolean;
  canCancel: boolean;
  onComplete: () => void;
  onCancel: () => void;
};

export function DeliveryCard({
  delivery,
  canComplete,
  canCancel,
  onComplete,
  onCancel,
}: DeliveryCardProps): ReactElement {
  return (
    <li className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center">
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary"
      >
        {delivery.sequence}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="font-semibold text-foreground">{delivery.recipient}</span>
        <span className="text-sm text-muted">{delivery.address}</span>
        <span className="text-xs text-muted">
          Prazo {formatDateTime(delivery.dueAt)}
          {delivery.completedAt === null
            ? ''
            : ` · concluída em ${formatDateTime(delivery.completedAt)}`}
        </span>
        {delivery.cancelReason === null ? null : (
          <span className="text-xs text-danger">Motivo: {delivery.cancelReason}</span>
        )}
        <DeliveryStatusBadges status={delivery.status} isLate={delivery.isLate} />
      </div>
      {canComplete || canCancel ? (
        <div className="flex gap-2">
          {canCancel ? (
            <Button variant="secondary" onClick={onCancel}>
              <X aria-hidden="true" className="size-4" />
              Cancelar
            </Button>
          ) : null}
          {canComplete ? (
            <Button onClick={onComplete}>
              <Check aria-hidden="true" className="size-4" />
              Concluir
            </Button>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}
