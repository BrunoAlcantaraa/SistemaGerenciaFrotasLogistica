import type { ReactElement, ReactNode } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { Field } from './field';
import { Select } from './select';

type FormSelectProps = {
  label: string;
  error?: string | undefined;
  registration: UseFormRegisterReturn;
  children: ReactNode;
};

export function FormSelect({
  label,
  error,
  registration,
  children,
}: FormSelectProps): ReactElement {
  return (
    <Field label={label} error={error}>
      {(controlProps) => (
        <Select {...controlProps} {...registration}>
          {children}
        </Select>
      )}
    </Field>
  );
}
