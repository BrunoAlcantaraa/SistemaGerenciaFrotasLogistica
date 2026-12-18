import { describe, expect, it } from 'vitest';
import { makeMaintenance } from './maintenance-fixtures';
import { maintenanceActions } from './maintenance-permissions';

describe('maintenanceActions', () => {
  it('só admin e gestor agendam', () => {
    expect(maintenanceActions.canSchedule('fleet_manager')).toBe(true);
    expect(maintenanceActions.canSchedule('mechanic')).toBe(false);
    expect(maintenanceActions.canSchedule(undefined)).toBe(false);
  });

  it('inicia só a agendada, e a oficina inteira pode iniciar', () => {
    const scheduled = makeMaintenance();
    expect(maintenanceActions.canStart(scheduled, 'mechanic')).toBe(true);
    expect(maintenanceActions.canStart(scheduled, 'operator')).toBe(false);
    expect(maintenanceActions.canStart(makeMaintenance({ status: 'done' }), 'admin')).toBe(false);
  });

  it('encerra só a em andamento', () => {
    expect(maintenanceActions.canFinish(makeMaintenance({ status: 'in_progress' }), 'admin')).toBe(
      true,
    );
    expect(maintenanceActions.canFinish(makeMaintenance(), 'admin')).toBe(false);
  });

  it('só o mecânico registra serviço, com a manutenção em andamento', () => {
    const inProgress = makeMaintenance({ status: 'in_progress' });
    expect(maintenanceActions.canAddService(inProgress, 'mechanic')).toBe(true);
    expect(maintenanceActions.canAddService(inProgress, 'fleet_manager')).toBe(false);
    expect(maintenanceActions.canAddService(makeMaintenance(), 'mechanic')).toBe(false);
  });
});
