'use client';

import type { ReactElement } from 'react';
import { AsyncValue } from '@/components/ui/async-value';
import { StatCard } from '@/components/ui/stat-card';
import { useIndicators } from '../hooks/use-indicators';
import { formatCostPerKm, formatKm, formatKmPerLiter, formatPercent } from '../utils/report-format';
import { plural } from '@/lib/plural';

// RF11: disponibilidade (agora) e entregas, consumo e custo dos últimos 30 dias.
export function IndicatorsPanel(): ReactElement {
  const { data, error, reload } = useIndicators();
  return (
    <section aria-labelledby="indicators-title" className="flex flex-col gap-4">
      <h2 id="indicators-title" className="text-lg font-semibold text-foreground">
        Indicadores da frota
        <span className="ml-2 text-sm font-normal text-muted">últimos 30 dias</span>
      </h2>
      <AsyncValue
        data={data}
        error={error}
        onRetry={reload}
        errorMessage="Não foi possível carregar os indicadores."
      >
        {(indicators) => (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <StatCard
              label="Disponibilidade da frota"
              value={formatPercent(indicators.availabilityPercent)}
              hint={`${plural(indicators.activeVehicles, 'ativo', 'ativos')} · ${indicators.vehiclesInMaintenance} em manutenção`}
            />
            <StatCard
              label="Entregas no prazo"
              value={formatPercent(indicators.onTimePercent)}
              hint={`${indicators.onTimeDeliveries} de ${plural(indicators.completedDeliveries, 'concluída', 'concluídas')}`}
            />
            <StatCard
              label="Consumo médio"
              value={formatKmPerLiter(indicators.kmPerLiter)}
              hint={`${formatKm(indicators.km)} medidos`}
            />
            <StatCard
              label="Custo por km"
              value={formatCostPerKm(indicators.costPerKmCents)}
              hint="Combustível + manutenção"
            />
            <StatCard
              label="Veículos em manutenção"
              value={String(indicators.vehiclesInMaintenance)}
            />
          </div>
        )}
      </AsyncValue>
    </section>
  );
}
