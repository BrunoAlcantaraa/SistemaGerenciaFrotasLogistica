'use client';

import { useRef, useState } from 'react';
import { toErrorMessage } from '@/lib/error-message';
import type { Submission } from '@/lib/submission';
import { toast } from '@/stores/toast-store';

type ConfirmActionConfig<T> = {
  run: (target: T) => Promise<unknown>;
  successMessage: (target: T) => string;
  fallback: string;
  onDone: () => void;
};

export type ConfirmActionResult<T> = {
  // Mantido após fechar, para o texto não sumir do diálogo durante a animação de saída.
  target: T | undefined;
  isOpen: boolean;
  submission: Submission;
  request: (target: T) => void;
  cancel: () => void;
};

// Ação que pede confirmação (excluir, desativar): o erro da API fica no diálogo aberto.
export function useConfirmAction<T>(config: ConfirmActionConfig<T>): ConfirmActionResult<T> {
  const [target, setTarget] = useState<T | undefined>(undefined);
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const isInFlight = useRef(false);

  const request = (next: T): void => {
    setTarget(next);
    setError(undefined);
    setIsOpen(true);
  };

  const cancel = (): void => {
    if (!isInFlight.current) setIsOpen(false);
  };

  const submit = async (): Promise<void> => {
    if (target === undefined || isInFlight.current) return;
    isInFlight.current = true;
    setIsPending(true);
    try {
      await config.run(target);
      toast.success(config.successMessage(target));
      setIsOpen(false);
      config.onDone();
    } catch (cause: unknown) {
      setError(toErrorMessage(cause, config.fallback));
    } finally {
      isInFlight.current = false;
      setIsPending(false);
    }
  };

  return { target, isOpen, submission: { isPending, error, submit }, request, cancel };
}
