import type { ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { FormInput } from '@/components/ui/form-input';
import { FormSelect } from '@/components/ui/form-select';
import type { RouteOptions } from '../hooks/use-route-options';
import type { RouteFormValues } from '../schemas/route-form-schema';

type RouteAssignmentFieldsProps = {
  form: UseFormReturn<RouteFormValues>;
  options: RouteOptions;
};

// A API confere CNH (validade e categoria) e conflito de agenda; aqui só se escolhe.
export function RouteAssignmentFields({ form, options }: RouteAssignmentFieldsProps): ReactElement {
  const { register } = form;
  const errors = form.formState.errors;
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <FormSelect
        label="Centro de origem"
        error={errors.originId?.message}
        registration={register('originId')}
      >
        <option value="">Escolha…</option>
        {options.centers.map((center) => (
          <option key={center.id} value={center.id}>
            {center.name} ({center.city}/{center.state})
          </option>
        ))}
      </FormSelect>
      <FormInput
        label="Data"
        type="date"
        error={errors.plannedOn?.message}
        registration={register('plannedOn')}
      />
      <FormSelect
        label="Veículo"
        error={errors.vehicleId?.message}
        registration={register('vehicleId')}
      >
        <option value="">Escolha…</option>
        {options.vehicles.map((vehicle) => (
          <option key={vehicle.id} value={vehicle.id}>
            {vehicle.plate} · {vehicle.brand} {vehicle.model} (exige CNH{' '}
            {vehicle.requiredLicenseCategory})
          </option>
        ))}
      </FormSelect>
      <FormSelect
        label="Motorista"
        error={errors.driverId?.message}
        registration={register('driverId')}
      >
        <option value="">Escolha…</option>
        {options.drivers.map((driver) => (
          <option key={driver.id} value={driver.id}>
            {driver.name} · CNH {driver.licenseCategory}
            {driver.licenseStatus === 'expired' ? ' (vencida)' : ''}
          </option>
        ))}
      </FormSelect>
    </div>
  );
}
