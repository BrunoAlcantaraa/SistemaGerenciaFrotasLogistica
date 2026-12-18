import type { ReactElement } from 'react';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { Vehicle } from '@/features/vehicles';
import type { RefuelingListFilters } from '../hooks/use-refuelings-list';

type RefuelingsFiltersProps = {
  vehicles: readonly Vehicle[];
  filters: RefuelingListFilters;
  onChange: (next: Partial<RefuelingListFilters>) => void;
};

export function RefuelingsFilters({
  vehicles,
  filters,
  onChange,
}: RefuelingsFiltersProps): ReactElement {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:max-w-3xl">
      <Select
        aria-label="Veículo"
        value={filters.vehicleId}
        onChange={(event) => onChange({ vehicleId: event.target.value })}
      >
        <option value="">Todos os veículos</option>
        {vehicles.map((vehicle) => (
          <option key={vehicle.id} value={vehicle.id}>
            {vehicle.plate} · {vehicle.model}
          </option>
        ))}
      </Select>
      <Input
        type="date"
        aria-label="De"
        title="De"
        value={filters.from}
        onChange={(event) => onChange({ from: event.target.value })}
      />
      <Input
        type="date"
        aria-label="Até"
        title="Até"
        value={filters.to}
        onChange={(event) => onChange({ to: event.target.value })}
      />
    </div>
  );
}
