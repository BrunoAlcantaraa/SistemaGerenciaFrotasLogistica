import type { ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { FormInput } from '@/components/ui/form-input';
import { FormSelect } from '@/components/ui/form-select';
import type { VehicleFormValues } from '../schemas/vehicle-form-schema';
import { VEHICLE_TYPES } from '../schemas/vehicle-schema';
import { VEHICLE_TYPE_LABEL } from '../utils/vehicle-labels';

type VehicleFormFieldsProps = {
  form: UseFormReturn<VehicleFormValues, unknown, VehicleFormValues>;
};

export function VehicleFormFields({ form }: VehicleFormFieldsProps): ReactElement {
  const { register } = form;
  const errors = form.formState.errors;
  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <FormInput
          label="Placa"
          placeholder="ABC1D23"
          autoCapitalize="characters"
          error={errors.plate?.message}
          registration={register('plate')}
        />
        <FormSelect label="Tipo" error={errors.type?.message} registration={register('type')}>
          {VEHICLE_TYPES.map((type) => (
            <option key={type} value={type}>
              {VEHICLE_TYPE_LABEL[type]}
            </option>
          ))}
        </FormSelect>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <FormInput label="Marca" error={errors.brand?.message} registration={register('brand')} />
        <FormInput label="Modelo" error={errors.model?.message} registration={register('model')} />
      </div>
      <div className="grid grid-cols-3 gap-4">
        <FormInput
          label="Ano"
          inputMode="numeric"
          error={errors.year?.message}
          registration={register('year')}
        />
        <FormInput
          label="Capacidade (kg)"
          inputMode="numeric"
          error={errors.capacityKg?.message}
          registration={register('capacityKg')}
        />
        <FormInput
          label="Hodômetro (km)"
          inputMode="numeric"
          error={errors.odometerKm?.message}
          registration={register('odometerKm')}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <FormInput
          label="Vencimento do seguro"
          type="date"
          error={errors.insuranceExpiresOn?.message}
          registration={register('insuranceExpiresOn')}
        />
        <FormInput
          label="Vencimento do licenciamento"
          type="date"
          error={errors.licensingExpiresOn?.message}
          registration={register('licensingExpiresOn')}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <FormInput
          label="Próxima revisão (data)"
          type="date"
          error={errors.nextRevisionOn?.message}
          registration={register('nextRevisionOn')}
        />
        <FormInput
          label="Próxima revisão (km)"
          inputMode="numeric"
          error={errors.nextRevisionKm?.message}
          registration={register('nextRevisionKm')}
        />
      </div>
    </>
  );
}
