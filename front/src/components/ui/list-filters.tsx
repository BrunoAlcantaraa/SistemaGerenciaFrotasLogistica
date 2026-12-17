import { Search } from 'lucide-react';
import type { ReactElement } from 'react';
import { Input } from './input';
import { Select } from './select';

export type FilterOption<T extends string> = { value: T; label: string };

type ListFiltersProps<T extends string> = {
  searchLabel: string;
  search: string;
  onSearchChange: (value: string) => void;
  // Sem opções, só a busca aparece.
  options?: readonly FilterOption<T>[] | undefined;
  selectLabel?: string | undefined;
  selected?: T | undefined;
  onSelectedChange?: ((value: T) => void) | undefined;
};

// Busca por texto e um filtro de lista, acima das tabelas de cadastro.
export function ListFilters<T extends string>({
  searchLabel,
  search,
  onSearchChange,
  options,
  selectLabel,
  selected,
  onSelectedChange,
}: ListFiltersProps<T>): ReactElement {
  const hasSelect = options !== undefined && options.length > 0;
  return (
    <div className={hasSelect ? 'grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_220px]' : ''}>
      <Input
        icon={Search}
        type="search"
        aria-label={searchLabel}
        placeholder={searchLabel}
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
      />
      {hasSelect ? (
        <Select
          aria-label={selectLabel}
          value={selected}
          onChange={(event) => {
            const option = options.find((item) => item.value === event.target.value);
            if (option !== undefined) onSelectedChange?.(option.value);
          }}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      ) : null}
    </div>
  );
}
