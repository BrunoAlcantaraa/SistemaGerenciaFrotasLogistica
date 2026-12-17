import { z } from 'zod';
import { checkCredentials, optionalPhoneField } from '@/lib/form-fields';
import { STAFF_ROLES } from './user-schema';

export const userFormSchema = z
  .object({
    isEditing: z.boolean(),
    name: z.string().trim().min(2, 'Informe o nome.'),
    email: z.string(),
    password: z.string(),
    role: z.enum(STAFF_ROLES, 'Escolha o papel.'),
    phone: optionalPhoneField,
  })
  .superRefine((values, context) => {
    if (!values.isEditing) checkCredentials(values, context);
  });

export type UserFormValues = z.infer<typeof userFormSchema>;

export const USER_FORM_DEFAULTS: UserFormValues = {
  isEditing: false,
  name: '',
  email: '',
  password: '',
  role: 'operator',
  phone: '',
};
