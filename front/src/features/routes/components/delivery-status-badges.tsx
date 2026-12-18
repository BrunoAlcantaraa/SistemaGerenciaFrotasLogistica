import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import type { Delivery } from '../schemas/route-schema';
import { DELIVERY_STATUS_LABEL, DELIVERY_STATUS_TONE, lateLabel } from '../utils/route-labels';

type DeliveryStatusBadgesProps = Pick<Delivery, 'status' | 'isLate'>;

// Status gravado + o atraso calculado pela API (RF6).
export function DeliveryStatusBadges({ status, isLate }: DeliveryStatusBadgesProps): ReactElement {
  return (
    <span className="flex flex-wrap gap-1.5">
      {status === 'completed' && isLate ? null : (
        <Badge tone={DELIVERY_STATUS_TONE[status]} dot>
          {DELIVERY_STATUS_LABEL[status]}
        </Badge>
      )}
      {isLate ? (
        <Badge tone="warning" dot>
          {lateLabel(status)}
        </Badge>
      ) : null}
    </span>
  );
}
