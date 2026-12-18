import type { BadgeTone } from '@/components/ui/badge';
import type { MaintenanceStatus, MaintenanceType } from '../schemas/maintenance-schema';

export const MAINTENANCE_STATUS_LABEL: Record<MaintenanceStatus, string> = {
  scheduled: 'Agendada',
  in_progress: 'Em andamento',
  done: 'Concluída',
};

export const MAINTENANCE_STATUS_TONE: Record<MaintenanceStatus, BadgeTone> = {
  scheduled: 'primary',
  in_progress: 'warning',
  done: 'success',
};

export const MAINTENANCE_TYPE_LABEL: Record<MaintenanceType, string> = {
  preventive: 'Preventiva',
  corrective: 'Corretiva',
};
