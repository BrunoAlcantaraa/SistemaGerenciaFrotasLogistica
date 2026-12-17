import type { ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { FormInput } from '@/components/ui/form-input';
import { FormSelect } from '@/components/ui/form-select';
import type { DriverFormValues } from '../schemas/driver-form-schema';
import { LICENSE_CATEGORIES } from '../schemas/driver-schema';

type DriverFormFieldsProps = {
  form: UseFormReturn<DriverFormValues, unknown, DriverFormValues>;
  isEditing: boolean;
};

// Na edição, e-mail, CPF e senha não aparecem: são definidos só no cadastro.
export function DriverFormFields({ form, isEditing }: DriverFormFieldsProps): ReactElement {
  const { register } = form;
  const errors = form.formState.errors;
  return (
    <>
      <FormInput
        label="Nome"
        autoComplete="off"
        error={errors.name?.message}
        registration={register('name')}
      />
      {isEditing ? null : (
        <>
          <FormInput
            label="E-mail (login)"
            type="email"
            autoComplete="off"
            error={errors.email?.message}
            registration={register('email')}
          />
          <div className="grid grid-cols-2 gap-4">
            <FormInput
              label="Senha inicial"
              type="password"
              autoComplete="new-password"
              error={errors.password?.message}
              registration={register('password')}
            />
            <FormInput
              label="CPF"
              inputMode="numeric"
              placeholder="000.000.000-00"
              error={errors.cpf?.message}
              registration={register('cpf')}
            />
          </div>
        </>
      )}
      <FormInput
        label="Telefone (opcional)"
        type="tel"
        placeholder="(45) 99999-8888"
        error={errors.phone?.message}
        registration={register('phone')}
      />
      <div className="grid grid-cols-3 gap-4">
        <FormInput
          label="Nº da CNH"
          inputMode="numeric"
          error={errors.licenseNumber?.message}
          registration={register('licenseNumber')}
        />
        <FormSelect
          label="Categoria"
          error={errors.licenseCategory?.message}
          registration={register('licenseCategory')}
        >
          {LICENSE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </FormSelect>
        <FormInput
          label="Validade"
          type="date"
          error={errors.licenseExpiresOn?.message}
          registration={register('licenseExpiresOn')}
        />
      </div>
    </>
  );
}
