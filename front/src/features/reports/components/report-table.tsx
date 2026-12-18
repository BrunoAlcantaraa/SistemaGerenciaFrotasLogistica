import { FileSearch } from 'lucide-react';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { DataTable, type DataColumn } from '@/components/ui/data-table';
import { EmptyState } from '@/components/ui/empty-state';

type ReportTableProps<T> = {
  caption: string;
  rows: readonly T[];
  columns: readonly DataColumn<T>[];
  getRowId: (row: T) => string;
  emptyTitle: string;
};

// Tabela do relatório ou, sem linhas no período, o aviso de vazio.
export function ReportTable<T>({
  caption,
  rows,
  columns,
  getRowId,
  emptyTitle,
}: ReportTableProps<T>): ReactElement {
  if (rows.length === 0) {
    return (
      <Card>
        <EmptyState icon={FileSearch} title={emptyTitle} description="Escolha outro período." />
      </Card>
    );
  }
  return <DataTable caption={caption} rows={rows} columns={columns} getRowId={getRowId} />;
}
