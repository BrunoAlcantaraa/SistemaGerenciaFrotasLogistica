import { FileText, IdCard, ShieldCheck, Truck, Wrench, type LucideIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import type { Alert, AlertKind } from '../schemas/alert-schema';
import { alertDetail, alertTitle } from '../utils/alert-text';

const KIND_ICON: Record<AlertKind, LucideIcon> = {
  license: IdCard,
  insurance: ShieldCheck,
  licensing: Truck,
  revision_date: Wrench,
  revision_km: Wrench,
  document: FileText,
};

type AlertItemProps = {
  alert: Alert;
};

// Um vencimento: o quê, de quem, quando e a gravidade (por cor e por texto).
export function AlertItem({ alert }: AlertItemProps): ReactElement {
  const Icon = KIND_ICON[alert.kind];
  const isExpired = alert.severity === 'expired';
  return (
    <li className="flex items-start gap-3 rounded-xl border border-border bg-surface-2 p-3">
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-[10px] ${isExpired ? 'bg-danger/10 text-danger' : 'bg-warning/10 text-warning'}`}
      >
        <Icon aria-hidden="true" className="size-4" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-sm font-semibold text-foreground">
          {alertTitle(alert)} · {alert.target.label}
        </span>
        <span className="text-[13px] text-muted">
          {alert.target.type === 'vehicle' ? 'Veículo' : 'Motorista'} · {alertDetail(alert)}
        </span>
      </div>
      <Badge tone={isExpired ? 'danger' : 'warning'} dot>
        {isExpired ? 'Vencido' : 'A vencer'}
      </Badge>
    </li>
  );
}
