import type { UserRole } from '@/lib/roles';
import type { Maintenance } from '../schemas/maintenance-schema';

const WORKSHOP: readonly UserRole[] = ['admin', 'fleet_manager', 'mechanic'];
const MANAGERS: readonly UserRole[] = ['admin', 'fleet_manager'];

const hasRole = (role: UserRole | undefined, roles: readonly UserRole[]): boolean =>
  role !== undefined && roles.includes(role);

// Espelha as regras do backend (RF8/RF9) para mostrar só as ações permitidas.
export const maintenanceActions = {
  canSchedule: (role: UserRole | undefined): boolean => hasRole(role, MANAGERS),
  canStart: (maintenance: Maintenance, role: UserRole | undefined): boolean =>
    maintenance.status === 'scheduled' && hasRole(role, WORKSHOP),
  canFinish: (maintenance: Maintenance, role: UserRole | undefined): boolean =>
    maintenance.status === 'in_progress' && hasRole(role, WORKSHOP),
  // RF9: só o mecânico registra serviços, e só com a manutenção em andamento.
  canAddService: (maintenance: Maintenance, role: UserRole | undefined): boolean =>
    maintenance.status === 'in_progress' && role === 'mechanic',
};
