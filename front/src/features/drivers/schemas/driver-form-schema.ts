import { z } from 'zod';
import { digitsOnly, isValidCpf } from '@/lib/documents';
import { checkCredentials, optionalPhoneField } from '@/lib/form-fields';
import { LICENSE_CATEGORIES } from './driver-schema';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// E-mail, CPF e senha só existem no cadastro: na edição ficam fora do formulário.
export const driverFormSchema = z
  .object({
    isEditing: z.boolean(),
    name: z.string().trim().min(2, 'Informe o nome.'),
    email: z.string(),
    password: z.string(),
    phone: optionalPhoneField,
    cpf: z.string(),
    licenseNumber: z
      .string()
      .refine((value) => /^\d{11}$/.test(digitsOnly(value)), 'A CNH tem 11 dígitos.'),
    licenseCategory: z.enum(LICENSE_CATEGORIES, 'Escolha a categoria.'),
    licenseExpiresOn: z.string().regex(DATE_PATTERN, 'Informe a validade da CNH.'),
  })
  .superRefine((values, context) => {
    if (values.isEditing) return;
    checkCredentials(values, context);
    if (!isValidCpf(values.cpf)) {
      context.addIssue({ code: 'custom', path: ['cpf'], message: 'Informe um CPF válido.' });
    }
  });

export type DriverFormValues = z.infer<typeof driverFormSchema>;

export const DRIVER_FORM_DEFAULTS: DriverFormValues = {
  isEditing: false,
  name: '',
  email: '',
  password: '',
  phone: '',
  cpf: '',
  licenseNumber: '',
  licenseCategory: 'C',
  licenseExpiresOn: '',
};
