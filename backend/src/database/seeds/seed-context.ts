import type { EntityManager } from 'typeorm';

/** O que toda etapa do seed recebe: a transação aberta e o "hoje"/"agora" de referência das datas. */
export type SeedScope = {
  manager: EntityManager;
  /** Data de hoje no fuso da empresa (`YYYY-MM-DD`). */
  today: string;
  /** Instante de referência para horários (início de rota, prazos de entrega). */
  now: Date;
};

/** Item da lista pela posição; erro claro se o seed mudar e o índice deixar de existir. */
export function pick<T>(items: readonly T[], index: number): T {
  const item = items[index];
  if (item === undefined) throw new Error(`Seed: item ${index} não encontrado`);
  return item;
}
