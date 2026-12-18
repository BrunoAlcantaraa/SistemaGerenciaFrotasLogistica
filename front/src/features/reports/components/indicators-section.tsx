'use client';

import type { ReactElement } from 'react';
import { useHasRole } from '@/lib/use-current-role';
import { IndicatorsPanel } from './indicators-panel';

// Espelha os papéis do ReportsController: os outros nem pedem os indicadores (levariam 403).
const MANAGER_ROLES = ['admin', 'fleet_manager'] as const;

export function IndicatorsSection(): ReactElement | null {
  const canView = useHasRole(MANAGER_ROLES);
  return canView ? <IndicatorsPanel /> : null;
}
