import type { LucideIcon } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { Card } from './card';
import { EmptyState } from './empty-state';
import { ErrorState } from './error-state';
import { Skeleton } from './skeleton';

const SKELETON_ROWS = 4;

type AsyncContentProps<T> = {
  data: readonly T[] | undefined;
  error: unknown;
  onRetry: () => void;
  errorMessage: string;
  empty: { icon: LucideIcon; title: string; description: string };
  children: (data: readonly T[]) => ReactNode;
};

// Os quatro estados de uma lista: erro, carregando (esqueleto), vazia e com dados.
export function AsyncContent<T>({
  data,
  error,
  onRetry,
  errorMessage,
  empty,
  children,
}: AsyncContentProps<T>): ReactElement {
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
  if (data.length === 0) {
    return (
      <Card>
        <EmptyState icon={empty.icon} title={empty.title} description={empty.description} />
      </Card>
    );
  }
  return <>{children(data)}</>;
}
