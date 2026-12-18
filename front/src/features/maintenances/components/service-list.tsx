import { ClipboardList } from 'lucide-react';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { formatCents, formatDate } from '@/lib/format';
import type { Maintenance } from '../schemas/maintenance-schema';

// RF9: serviços executados pelos mecânicos e o custo total da manutenção.
export function ServiceList({ maintenance }: { maintenance: Maintenance }): ReactElement {
  if (maintenance.services.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="Nenhum serviço registrado"
        description="O mecânico registra os serviços com a manutenção em andamento."
      />
    );
  }
  return (
    <Card className="divide-y divide-border">
      <ul className="divide-y divide-border">
        {maintenance.services.map((service) => (
          <li key={service.id} className="flex items-start justify-between gap-4 p-4">
            <span className="flex flex-col gap-0.5">
              <span className="text-sm text-foreground">{service.description}</span>
              <span className="text-xs text-muted">
                {service.mechanicName} · {formatDate(service.performedOn)}
              </span>
            </span>
            <span className="text-sm font-medium whitespace-nowrap">
              {formatCents(service.costCents)}
            </span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between p-4 text-sm font-semibold text-foreground">
        <span>Total</span>
        <span>{formatCents(maintenance.totalCostCents)}</span>
      </p>
    </Card>
  );
}
