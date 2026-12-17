export type ActiveFilter = 'all' | 'active' | 'inactive';

export const ACTIVE_FILTER_OPTIONS: readonly { value: ActiveFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'active', label: 'Ativos' },
  { value: 'inactive', label: 'Inativos' },
];

export function matchesActiveFilter(filter: ActiveFilter, isActive: boolean): boolean {
  return filter === 'all' || (filter === 'active') === isActive;
}
