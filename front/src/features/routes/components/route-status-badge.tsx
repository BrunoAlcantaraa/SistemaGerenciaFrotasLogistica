import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import type { RouteStatus } from '../schemas/route-schema';
import { ROUTE_STATUS_LABEL, ROUTE_STATUS_TONE } from '../utils/route-labels';

export function RouteStatusBadge({ status }: { status: RouteStatus }): ReactElement {
  return (
    <Badge tone={ROUTE_STATUS_TONE[status]} dot>
      {ROUTE_STATUS_LABEL[status]}
    </Badge>
  );
}
