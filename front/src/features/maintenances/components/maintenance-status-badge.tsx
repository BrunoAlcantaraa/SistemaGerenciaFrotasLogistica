import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import type { MaintenanceStatus } from '../schemas/maintenance-schema';
import { MAINTENANCE_STATUS_LABEL, MAINTENANCE_STATUS_TONE } from '../utils/maintenance-labels';

export function MaintenanceStatusBadge({ status }: { status: MaintenanceStatus }): ReactElement {
  return (
    <Badge tone={MAINTENANCE_STATUS_TONE[status]} dot>
      {MAINTENANCE_STATUS_LABEL[status]}
    </Badge>
  );
}
