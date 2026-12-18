import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { formatElapsed, isStale } from '@/lib/relative-time';
import type { Position } from '../schemas/tracking-schema';

type SignalBadgeProps = { position: Position | null; now: number };

// Idade da última posição: verde se recente, amarelo se o sinal parece ter caído.
export function SignalBadge({ position, now }: SignalBadgeProps): ReactElement {
  if (position === null) return <Badge tone="neutral">Sem sinal</Badge>;
  return (
    <Badge tone={isStale(position.recordedAt, now) ? 'warning' : 'success'} dot>
      {formatElapsed(position.recordedAt, now)}
    </Badge>
  );
}
