import type { ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { FormInput } from '@/components/ui/form-input';
import { FormSelect } from '@/components/ui/form-select';
import { ROLE_LABEL } from '@/lib/roles';
import type { UserFormValues } from '../schemas/user-form-schema';
import { STAFF_ROLES } from '../schemas/user-schema';

type UserFormFieldsProps = {
  form: UseFormReturn<UserFormValues, unknown, UserFormValues>;
  isEditing: boolean;
};

export function UserFormFields({ form, isEditing }: UserFormFieldsProps): ReactElement {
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
          <FormInput
            label="Senha inicial"
            type="password"
            autoComplete="new-password"
            error={errors.password?.message}
            registration={register('password')}
          />
        </>
      )}
      <div className="grid grid-cols-2 gap-4">
        <FormSelect label="Papel" error={errors.role?.message} registration={register('role')}>
          {STAFF_ROLES.map((role) => (
            <option key={role} value={role}>
              {ROLE_LABEL[role]}
            </option>
          ))}
        </FormSelect>
        <FormInput
          label="Telefone (opcional)"
          type="tel"
          placeholder="(45) 99999-8888"
          error={errors.phone?.message}
          registration={register('phone')}
        />
      </div>
      <p className="text-xs text-muted">
        Motoristas são cadastrados na tela Motoristas, com CPF e CNH.
      </p>
    </>
  );
}
