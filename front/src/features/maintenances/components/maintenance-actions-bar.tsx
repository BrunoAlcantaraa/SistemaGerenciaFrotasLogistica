import { ClipboardPlus, Flag, Play } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import type { UserRole } from '@/lib/roles';
import type { UseMaintenanceDetailResult } from '../hooks/use-maintenance-detail';
import type { Maintenance } from '../schemas/maintenance-schema';
import { maintenanceActions } from '../utils/maintenance-permissions';

type MaintenanceActionsBarProps = {
  maintenance: Maintenance;
  role: UserRole | undefined;
  detail: UseMaintenanceDetailResult;
};

export function MaintenanceActionsBar({
  maintenance,
  role,
  detail,
}: MaintenanceActionsBarProps): ReactElement {
  return (
    <div className="flex flex-wrap gap-2">
      {maintenanceActions.canAddService(maintenance, role) ? (
        <Button variant="secondary" onClick={detail.service.openCreate}>
          <ClipboardPlus aria-hidden="true" className="size-4" />
          Registrar serviço
        </Button>
      ) : null}
      {maintenanceActions.canStart(maintenance, role) ? (
        <Button onClick={() => detail.start.request(maintenance)}>
          <Play aria-hidden="true" className="size-4" />
          Iniciar manutenção
        </Button>
      ) : null}
      {maintenanceActions.canFinish(maintenance, role) ? (
        <Button onClick={() => detail.finish.request(maintenance)}>
          <Flag aria-hidden="true" className="size-4" />
          Concluir manutenção
        </Button>
      ) : null}
    </div>
  );
}
