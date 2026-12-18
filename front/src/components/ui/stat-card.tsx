import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';

export function StatCard({ label, value }: { label: string; value: string }): ReactElement {
  return (
    <Card className="flex flex-col gap-1 p-5">
      <span className="text-xs font-medium text-muted">{label}</span>
      <span className="text-xl font-semibold text-foreground">{value}</span>
    </Card>
  );
}
