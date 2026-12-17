import { z } from 'zod';
import { USER_ROLES } from '@/lib/roles';

// Espelha UserResponseDto do backend.
export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(USER_ROLES),
  isActive: z.boolean(),
  phone: z.string().nullable(),
  createdAt: z.string(),
});

export type User = z.infer<typeof userSchema>;

// Motoristas têm cadastro próprio (CPF, CNH): esta tela cuida só da equipe interna.
export const STAFF_ROLES = ['admin', 'fleet_manager', 'operator', 'mechanic'] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];
