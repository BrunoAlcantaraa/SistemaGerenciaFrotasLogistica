'use client';

import { CalendarClock, Wrench } from 'lucide-react';
import type { ReactElement } from 'react';
import { AsyncValue } from '@/components/ui/async-value';
import { StatCard } from '@/components/ui/stat-card';
import { useMechanicDashboard } from '../hooks/use-mechanic-dashboard';
import { MaintenanceQueueList } from './maintenance-queue-list';

// Quantas agendadas aparecem no painel; a lista completa fica em Manutenções.
const SCHEDULED_PREVIEW = 5;

// Painel do mecânico: o que está na oficina agora e o que vem a seguir (RF8, RF9).
export function MechanicDashboard(): ReactElement {
  const { data, error, reload } = useMechanicDashboard();
  return (
    <section aria-labelledby="workshop-title" className="flex flex-col gap-4">
      <h2 id="workshop-title" className="text-lg font-semibold text-foreground">
        Oficina
      </h2>
      <AsyncValue
        data={data}
        error={error}
        onRetry={reload}
        errorMessage="Não foi possível carregar as manutenções."
      >
        {(queue) => (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-3">
              <StatCard label="Em andamento" value={String(queue.inProgress.length)} />
              <StatCard label="Agendadas" value={String(queue.scheduled.length)} />
              <StatCard
                label="Atrasadas"
                value={String(queue.overdueCount)}
                hint="Data já passou"
              />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <MaintenanceQueueList
                title="Em andamento"
                icon={Wrench}
                maintenances={queue.inProgress}
                emptyText="Nenhum veículo na oficina agora."
                today={queue.today}
              />
              <MaintenanceQueueList
                title="Próximas agendadas"
                icon={CalendarClock}
                maintenances={queue.scheduled.slice(0, SCHEDULED_PREVIEW)}
                emptyText="Nenhuma manutenção agendada."
                today={queue.today}
              />
            </div>
          </div>
        )}
      </AsyncValue>
    </section>
  );
}
