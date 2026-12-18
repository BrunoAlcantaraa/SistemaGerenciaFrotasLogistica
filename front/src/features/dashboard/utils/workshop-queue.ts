import type { Maintenance } from '@/features/maintenances';

type QueueEntry = Pick<Maintenance, 'status' | 'scheduledOn'>;

export type WorkshopQueue<T extends QueueEntry> = {
  inProgress: T[];
  // Agendadas, da data mais próxima para a mais distante (as atrasadas primeiro).
  scheduled: T[];
  // Agendadas com a data já passada e ainda não iniciadas.
  overdueCount: number;
};

/** Fila da oficina para o painel do mecânico; as concluídas ficam de fora. */
export function workshopQueue<T extends QueueEntry>(
  maintenances: readonly T[],
  today: string,
): WorkshopQueue<T> {
  const scheduled = maintenances
    .filter((maintenance) => maintenance.status === 'scheduled')
    .sort((a, b) => a.scheduledOn.localeCompare(b.scheduledOn));
  return {
    inProgress: maintenances.filter((maintenance) => maintenance.status === 'in_progress'),
    scheduled,
    overdueCount: scheduled.filter((maintenance) => maintenance.scheduledOn < today).length,
  };
}
