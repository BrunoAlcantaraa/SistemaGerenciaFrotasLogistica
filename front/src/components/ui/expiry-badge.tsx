import type { ReactElement } from 'react';
import { EXPIRY_LABEL, EXPIRY_TONE, expiryStatusOf } from '@/lib/expiry';
import { formatDate } from '@/lib/format';
import { Badge } from './badge';

type ExpiryBadgeProps = {
  expiresOn: string;
};

// Data de vencimento com a situação (em dia, a vencer, vencido) por cor e por texto.
export function ExpiryBadge({ expiresOn }: ExpiryBadgeProps): ReactElement {
  const status = expiryStatusOf(expiresOn);
  return (
    <span className="flex flex-col gap-1">
      <span className="text-sm text-foreground">{formatDate(expiresOn)}</span>
      <Badge tone={EXPIRY_TONE[status]} dot>
        {EXPIRY_LABEL[status]}
      </Badge>
    </span>
  );
}
