import type { ReactElement, ReactNode } from 'react';

type InfoItemProps = { label: string; children: ReactNode };

// Par rótulo/valor dentro de um <dl> (resumos e detalhes).
export function InfoItem({ label, children }: InfoItemProps): ReactElement {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className="text-sm text-foreground">{children}</dd>
    </div>
  );
}
