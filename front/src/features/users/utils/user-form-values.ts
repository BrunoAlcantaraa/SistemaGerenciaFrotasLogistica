import { toPhonePayload } from '@/lib/form-fields';
import type { UserFormValues } from '../schemas/user-form-schema';
import { STAFF_ROLES, type StaffRole, type User } from '../schemas/user-schema';
import type { CreateUserPayload, UpdateUserPayload } from '../services/users-service';

export function isStaffRole(role: string): role is StaffRole {
  return STAFF_ROLES.some((staffRole) => staffRole === role);
}

export function userToFormValues(user: User): UserFormValues {
  return {
    isEditing: true,
    name: user.name,
    email: user.email,
    password: '',
    role: isStaffRole(user.role) ? user.role : 'operator',
    phone: user.phone ?? '',
  };
}

export function toUpdateUserPayload(values: UserFormValues): UpdateUserPayload {
  return { name: values.name.trim(), role: values.role, phone: toPhonePayload(values.phone) };
}

export function toCreateUserPayload(values: UserFormValues): CreateUserPayload {
  return {
    name: values.name.trim(),
    email: values.email.trim(),
    password: values.password,
    role: values.role,
    phone: toPhonePayload(values.phone),
  };
}
