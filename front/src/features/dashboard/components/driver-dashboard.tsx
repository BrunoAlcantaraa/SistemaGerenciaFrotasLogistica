'use client';

import type { ReactElement } from 'react';
import { AsyncValue } from '@/components/ui/async-value';
import { useDriverDashboard } from '../hooks/use-driver-dashboard';
import { CurrentRouteCard } from './current-route-card';
import { LicenseCard } from './license-card';
import { RecentRefuelingsCard } from './recent-refuelings-card';

// Painel do motorista: o que ele precisa ver antes de sair (rota, CNH, abastecimentos).
export function DriverDashboard(): ReactElement {
  const { data, error, reload } = useDriverDashboard();
  return (
    <section aria-labelledby="driver-day-title" className="flex flex-col gap-4">
      <h2 id="driver-day-title" className="text-lg font-semibold text-foreground">
        Meu dia
      </h2>
      <AsyncValue
        data={data}
        error={error}
        onRetry={reload}
        errorMessage="Não foi possível carregar o seu painel."
      >
        {(day) => (
          <div className="grid gap-4 lg:grid-cols-2">
            <CurrentRouteCard route={day.route} next={day.next} today={day.today} />
            <div className="flex flex-col gap-4">
              <LicenseCard driver={day.driver} />
              <RecentRefuelingsCard refuelings={day.refuelings} />
            </div>
          </div>
        )}
      </AsyncValue>
    </section>
  );
}
