import type { ReactElement } from 'react';
import { Card } from './card';

type StatCardProps = {
  label: string;
  value: string;
  // Linha de contexto abaixo do número (ex.: "7 ativos · 1 em manutenção").
  hint?: string | undefined;
};

// Cartão de número dos totais e indicadores.
export function StatCard({ label, value, hint }: StatCardProps): ReactElement {
  return (
    <Card className="flex flex-col gap-1 p-5">
      <span className="text-xs font-medium text-muted">{label}</span>
      <span className="text-xl font-semibold text-foreground">{value}</span>
      {hint === undefined ? null : <span className="text-xs text-muted">{hint}</span>}
    </Card>
  );
}
