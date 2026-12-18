'use client';

import { BellOff } from 'lucide-react';
import type { ReactElement } from 'react';
import { AsyncContent } from '@/components/ui/async-content';
import { Badge } from '@/components/ui/badge';
import { useAlerts } from '../hooks/use-alerts';
import { AlertItem } from './alert-item';
import { plural } from '@/lib/plural';

// RF10: vencimentos de CNH, seguro, licenciamento, revisão e documentos (até 30 dias).
export function AlertsPanel(): ReactElement {
  const { alerts, expiredCount, expiringCount, error, reload } = useAlerts();
  return (
    <section aria-labelledby="alerts-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="alerts-title" className="text-lg font-semibold text-foreground">
          Alertas de vencimento
        </h2>
        {alerts === undefined || alerts.length === 0 ? null : (
          <div className="flex gap-2">
            <Badge tone="danger">{plural(expiredCount, 'vencido', 'vencidos')}</Badge>
            <Badge tone="warning">{`${expiringCount} a vencer`}</Badge>
          </div>
        )}
      </div>
      <AsyncContent
        data={alerts}
        error={error}
        onRetry={reload}
        errorMessage="Não foi possível carregar os alertas."
        empty={{
          icon: BellOff,
          title: 'Nenhum vencimento próximo',
          description: 'CNH, seguros, licenciamentos, revisões e documentos estão em dia.',
        }}
      >
        {(items) => (
          <ul className="flex flex-col gap-2">
            {items.map((alert) => (
              <AlertItem key={alert.id} alert={alert} />
            ))}
          </ul>
        )}
      </AsyncContent>
    </section>
  );
}
