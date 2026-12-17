import type { ReactElement, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type DataColumn<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  // Colunas secundárias somem no celular; a principal fica sempre.
  hideOnMobile?: boolean | undefined;
};

type DataTableProps<T> = {
  caption: string;
  rows: readonly T[];
  columns: readonly DataColumn<T>[];
  getRowId: (row: T) => string;
  // Linha aberta no painel de edição: fica destacada.
  selectedId?: string | undefined;
  actions?: ((row: T) => ReactNode) | undefined;
};

const SELECTED_ROW_CLASSES = 'bg-primary/5 ring-1 ring-primary ring-inset';

// Tabela genérica das telas de cadastro: cada feature só descreve as colunas.
export function DataTable<T>({
  caption,
  rows,
  columns,
  getRowId,
  selectedId,
  actions,
}: DataTableProps<T>): ReactElement {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
      <table className="w-full table-auto border-collapse">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-section">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  'px-4 py-3 text-left text-xs font-semibold whitespace-nowrap text-muted',
                  column.hideOnMobile === true && 'hidden md:table-cell',
                )}
              >
                {column.header}
              </th>
            ))}
            {actions === undefined ? null : (
              <th scope="col" className="px-4 py-3">
                <span className="sr-only">Ações</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const id = getRowId(row);
            const isSelected = id === selectedId;
            return (
              <tr
                key={id}
                aria-current={isSelected || undefined}
                className={cn('border-t border-border', isSelected && SELECTED_ROW_CLASSES)}
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(
                      'px-4 py-3 text-sm text-foreground',
                      column.hideOnMobile === true && 'hidden md:table-cell',
                    )}
                  >
                    {column.cell(row)}
                  </td>
                ))}
                {actions === undefined ? null : (
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1">{actions(row)}</div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
