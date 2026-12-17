import type { ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { FormInput } from '@/components/ui/form-input';
import type { DistributionCenterFormValues } from '../schemas/distribution-center-form-schema';

type DistributionCenterFormFieldsProps = {
  form: UseFormReturn<DistributionCenterFormValues, unknown, DistributionCenterFormValues>;
};

export function DistributionCenterFormFields({
  form,
}: DistributionCenterFormFieldsProps): ReactElement {
  const { register } = form;
  const errors = form.formState.errors;
  return (
    <>
      <FormInput
        label="Nome"
        placeholder="CD Cascavel"
        error={errors.name?.message}
        registration={register('name')}
      />
      <FormInput
        label="Endereço"
        error={errors.address?.message}
        registration={register('address')}
      />
      <div className="grid grid-cols-[minmax(0,1fr)_96px] gap-4">
        <FormInput label="Cidade" error={errors.city?.message} registration={register('city')} />
        <FormInput
          label="UF"
          maxLength={2}
          autoCapitalize="characters"
          error={errors.state?.message}
          registration={register('state')}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <FormInput
          label="Latitude"
          inputMode="decimal"
          placeholder="-24,9555"
          error={errors.latitude?.message}
          registration={register('latitude')}
        />
        <FormInput
          label="Longitude"
          inputMode="decimal"
          placeholder="-53,4552"
          error={errors.longitude?.message}
          registration={register('longitude')}
        />
      </div>
      <p className="text-xs text-muted">
        Dica: no OpenStreetMap ou Google Maps, clique com o botão direito no local para copiar as
        coordenadas.
      </p>
    </>
  );
}
