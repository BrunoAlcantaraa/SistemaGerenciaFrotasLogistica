'use client';

import { useState } from 'react';
import { useConfirmAction, type ConfirmActionResult } from './use-confirm-action';

type ReasonActionConfig<T> = {
  run: (target: T, reason: string) => Promise<unknown>;
  successMessage: (target: T) => string;
  fallback: string;
  onDone: () => void;
};

export type ReasonActionResult<T> = ConfirmActionResult<T> & {
  reason: string;
  setReason: (value: string) => void;
};

// Ação confirmada com um motivo digitado (cancelamentos). A API valida o motivo.
export function useReasonAction<T>(config: ReasonActionConfig<T>): ReasonActionResult<T> {
  const [reason, setReason] = useState('');
  const action = useConfirmAction<T>({
    run: (target) => config.run(target, reason.trim()),
    successMessage: config.successMessage,
    fallback: config.fallback,
    onDone: config.onDone,
  });
  const request = (target: T): void => {
    setReason('');
    action.request(target);
  };
  return { ...action, request, reason, setReason };
}
