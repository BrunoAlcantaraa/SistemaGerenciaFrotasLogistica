import type { ReactElement, ReactNode } from 'react';
import { Card } from './card';
import { ErrorState } from './error-state';
import { Skeleton } from './skeleton';

type AsyncValueProps<T> = {
  data: T | undefined;
  error: unknown;
  onRetry: () => void;
  errorMessage: string;
  children: (data: T) => ReactNode;
};

const SKELETON_ROWS = 4;

// Estados de um valor único carregado da API (detalhe, formulário com opções): erro, carregando e pronto.
export function AsyncValue<T>({
  data,
  error,
  onRetry,
  errorMessage,
  children,
}: AsyncValueProps<T>): ReactElement {
  if (error !== undefined) {
    return (
      <Card>
        <ErrorState message={errorMessage} onRetry={onRetry} />
      </Card>
    );
  }
  if (data === undefined) {
    return (
      <div
        role="status"
        aria-label="Carregando"
        className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-6"
      >
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <Skeleton key={index} className="h-6 w-full" />
        ))}
      </div>
    );
  }
  return <>{children(data)}</>;
}
