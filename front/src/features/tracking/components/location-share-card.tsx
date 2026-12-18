'use client';

import { CircleAlert, MapPin, MapPinOff } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatElapsed } from '@/lib/relative-time';
import { useNow } from '@/lib/use-now';
import { useLocationSharing } from '../hooks/use-location-sharing';

const STATUS_TEXT = {
  idle: 'Ligue para o operador acompanhar o veículo no mapa.',
  waiting: 'Aguardando o GPS do aparelho…',
  sharing: 'Compartilhando: a posição é enviada a cada 10 segundos.',
  error: 'O compartilhamento parou.',
} as const;

// RF5: o motorista envia a localização enquanto a rota está em andamento.
export function LocationShareCard({ onSent }: { onSent?: () => void }): ReactElement {
  const sharing = useLocationSharing(onSent);
  const now = useNow(1000);
  const isOn = sharing.status === 'waiting' || sharing.status === 'sharing';
  return (
    <Card className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
      <div className="flex flex-1 flex-col gap-1">
        <span className="font-semibold text-foreground">Localização em tempo real</span>
        <span className="text-sm text-muted">{STATUS_TEXT[sharing.status]}</span>
        {sharing.lastSentAt === undefined ? null : (
          <span className="text-xs text-muted">
            Última posição enviada {formatElapsed(sharing.lastSentAt, now)}
          </span>
        )}
        {sharing.error === undefined ? null : (
          <span role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
            <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
            {sharing.error}
          </span>
        )}
      </div>
      {isOn ? (
        <Button variant="secondary" onClick={sharing.stop}>
          <MapPinOff aria-hidden="true" className="size-4" />
          Parar
        </Button>
      ) : (
        <Button onClick={sharing.start}>
          <MapPin aria-hidden="true" className="size-4" />
          Compartilhar localização
        </Button>
      )}
    </Card>
  );
}
