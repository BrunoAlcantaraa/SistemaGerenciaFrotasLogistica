/** Linha de um SQL cru (`dataSource.query`), ainda sem tipo. */
export type RawRow = Record<string, unknown>;

function isRow(value: unknown): value is RawRow {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** O TypeORM tipa o resultado de `query()` como `any`: aqui ele vira uma lista de linhas. */
export function rowsOf(result: unknown): RawRow[] {
  if (!Array.isArray(result)) throw new Error('Resultado de consulta inesperado');
  return result.filter(isRow);
}

/**
 * Número de uma coluna. O driver `pg` devolve `bigint` e `numeric` (COUNT, SUM de inteiros) como
 * texto, para não perder precisão; os totais daqui cabem com folga em `number`. `NULL` vira 0.
 */
export function numberAt(row: RawRow, column: string): number {
  const value = row[column];
  if (value === null || value === undefined) return 0;
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed)) throw new Error(`Coluna ${column} não é numérica`);
  return parsed;
}

export function stringAt(row: RawRow, column: string): string {
  const value = row[column];
  if (typeof value !== 'string') throw new Error(`Coluna ${column} não é texto`);
  return value;
}
