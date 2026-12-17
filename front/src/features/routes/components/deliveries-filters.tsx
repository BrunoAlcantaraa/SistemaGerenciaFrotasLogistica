import type { ReactElement } from 'react';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { DeliveriesFilters, DeliveryView } from '../hooks/use-deliveries-list';

const VIEW_OPTIONS: readonly { value: DeliveryView; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'pending', label: 'Pendentes' },
  { value: 'late', label: 'Atrasadas' },
  { value: 'completed', label: 'Concluídas' },
  { value: 'cancelled', label: 'Canceladas' },
];

type DeliveriesFiltersBarProps = {
  filters: DeliveriesFilters;
  onChange: (next: Partial<DeliveriesFilters>) => void;
};

export function DeliveriesFiltersBar({
  filters,
  onChange,
}: DeliveriesFiltersBarProps): ReactElement {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:max-w-3xl">
      <Select
        aria-label="Situação da entrega"
        value={filters.view}
        onChange={(event) => {
          const option = VIEW_OPTIONS.find((item) => item.value === event.target.value);
          if (option !== undefined) onChange({ view: option.value });
        }}
      >
        {VIEW_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
      <Input
        type="date"
        aria-label="Prazo a partir de"
        title="Prazo a partir de"
        value={filters.from}
        onChange={(event) => onChange({ from: event.target.value })}
      />
      <Input
        type="date"
        aria-label="Prazo até"
        title="Prazo até"
        value={filters.to}
        onChange={(event) => onChange({ to: event.target.value })}
      />
    </div>
  );
}
