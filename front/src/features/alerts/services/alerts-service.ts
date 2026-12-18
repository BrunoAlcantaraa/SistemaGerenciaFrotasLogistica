import { z } from 'zod';
import { api } from '@/lib/api-client';
import { alertSchema, type Alert } from '../schemas/alert-schema';

export function listAlerts(): Promise<Alert[]> {
  return api.get('/alerts', z.array(alertSchema));
}
