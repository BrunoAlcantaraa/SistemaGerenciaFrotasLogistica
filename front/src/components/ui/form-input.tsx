import type { ComponentProps, ReactElement } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { Field } from './field';
import { Input } from './input';

type FormInputProps = Omit<
  ComponentProps<'input'>,
  'id' | 'name' | 'onChange' | 'onBlur' | 'ref'
> & {
  label: string;
  error?: string | undefined;
  registration: UseFormRegisterReturn;
};

// Campo de texto já ligado ao react-hook-form: rótulo, erro e ARIA em uma linha só.
export function FormInput({ label, error, registration, ...rest }: FormInputProps): ReactElement {
  return (
    <Field label={label} error={error}>
      {(controlProps) => <Input {...rest} {...controlProps} {...registration} />}
    </Field>
  );
}
