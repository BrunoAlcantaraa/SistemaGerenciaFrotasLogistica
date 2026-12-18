import { Fuel } from 'lucide-react';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import type { Refueling } from '@/features/refuelings';
import { formatCents, formatDateTime } from '@/lib/format';

type RecentRefuelingsCardProps = {
  refuelings: readonly Refueling[];
};

const litersFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

// Os últimos abastecimentos que o motorista registrou (RF7).
export function RecentRefuelingsCard({ refuelings }: RecentRefuelingsCardProps): ReactElement {
  return (
    <Card className="flex flex-col gap-3">
      <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Fuel aria-hidden="true" className="size-4 text-primary" />
        Últimos abastecimentos
      </span>
      {refuelings.length === 0 ? (
        <p className="text-sm text-muted">
          Nenhum ainda. Registre pelo detalhe da rota em andamento.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {refuelings.map((refueling) => (
            <li key={refueling.id} className="flex items-center justify-between gap-3 py-2.5">
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm text-foreground">{refueling.station}</span>
                <span className="text-xs text-muted">
                  {formatDateTime(refueling.refueledAt)} · {refueling.routeCode}
                </span>
              </span>
              <span className="flex shrink-0 flex-col items-end">
                <span className="text-sm font-semibold text-foreground">
                  {formatCents(refueling.totalCents)}
                </span>
                <span className="text-xs text-muted">
                  {litersFormatter.format(refueling.liters)} L
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
