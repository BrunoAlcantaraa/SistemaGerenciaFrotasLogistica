'use client';

import type { ReactElement } from 'react';
import { useHasRole } from '@/lib/use-current-role';
import { AlertsPanel } from './alerts-panel';

// Espelha os papéis do AlertsController: os outros nem pedem a lista (levariam 403).
const ALERT_ROLES = ['admin', 'fleet_manager', 'operator'] as const;

export function AlertsSection(): ReactElement | null {
  const canView = useHasRole(ALERT_ROLES);
  return canView ? <AlertsPanel /> : null;
}
