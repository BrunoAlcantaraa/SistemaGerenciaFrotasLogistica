import { z } from 'zod';
import { api } from '@/lib/api-client';
import { userSchema, type StaffRole, type User } from '../schemas/user-schema';

const USERS_PATH = '/users';

export type CreateUserPayload = {
  name: string;
  email: string;
  password: string;
  role: StaffRole;
  phone: string | null;
};

export type UpdateUserPayload = {
  name?: string;
  role?: StaffRole;
  phone?: string | null;
  isActive?: boolean;
};

export function listUsers(): Promise<User[]> {
  return api.get(USERS_PATH, z.array(userSchema));
}

export function createUser(payload: CreateUserPayload): Promise<User> {
  return api.post(USERS_PATH, userSchema, payload);
}

export function updateUser(id: string, payload: UpdateUserPayload): Promise<User> {
  return api.patch(`${USERS_PATH}/${encodeURIComponent(id)}`, userSchema, payload);
}
