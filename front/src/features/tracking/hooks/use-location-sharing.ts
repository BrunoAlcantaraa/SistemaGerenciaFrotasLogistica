'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toErrorMessage } from '@/lib/error-message';
import { sendPosition } from '../services/tracking-service';
import { POLL_INTERVAL_MS } from '../utils/polling';

export type SharingStatus = 'idle' | 'waiting' | 'sharing' | 'error';

export type UseLocationSharingResult = {
  status: SharingStatus;
  error: string | undefined;
  lastSentAt: string | undefined;
  start: () => void;
  stop: () => void;
};

const MAX_SPEED_KMH = 300;
const PERMISSION_DENIED = 1;

function geolocationMessage(error: GeolocationPositionError): string {
  return error.code === PERMISSION_DENIED
    ? 'Permita o acesso à localização no navegador para compartilhar.'
    : 'Não foi possível obter a localização do aparelho.';
}

/** GPS do navegador do motorista: envia no máximo uma posição a cada 10 s enquanto ligado. */
export function useLocationSharing(onSent?: () => void): UseLocationSharingResult {
  const [status, setStatus] = useState<SharingStatus>('idle');
  const [error, setError] = useState<string | undefined>(undefined);
  const [lastSentAt, setLastSentAt] = useState<string | undefined>(undefined);
  const watchId = useRef<number | undefined>(undefined);
  const lastSentMs = useRef(0);

  const stop = useCallback((): void => {
    if (watchId.current !== undefined) navigator.geolocation.clearWatch(watchId.current);
    watchId.current = undefined;
    setStatus('idle');
  }, []);

  const handlePosition = (position: GeolocationPosition): void => {
    if (position.timestamp - lastSentMs.current < POLL_INTERVAL_MS) return;
    lastSentMs.current = position.timestamp;
    const { latitude, longitude, speed } = position.coords;
    const speedKmh = speed === null ? null : Math.min(MAX_SPEED_KMH, Math.round(speed * 3.6));
    sendPosition({ latitude, longitude, speedKmh }).then(
      (sent) => {
        setStatus('sharing');
        setError(undefined);
        setLastSentAt(sent.recordedAt);
        onSent?.();
      },
      (cause: unknown) => {
        setStatus('error');
        setError(toErrorMessage(cause, 'Não foi possível enviar a localização.'));
      },
    );
  };

  const start = (): void => {
    if (!('geolocation' in navigator)) {
      setStatus('error');
      setError('Este navegador não oferece localização.');
      return;
    }
    setStatus('waiting');
    setError(undefined);
    lastSentMs.current = 0;
    watchId.current = navigator.geolocation.watchPosition(
      handlePosition,
      (cause) => {
        setStatus('error');
        setError(geolocationMessage(cause));
      },
      { enableHighAccuracy: true, maximumAge: 5000 },
    );
  };

  useEffect(() => stop, [stop]);

  return { status, error, lastSentAt, start, stop };
}
