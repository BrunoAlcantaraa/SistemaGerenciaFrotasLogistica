'use client';

import type { ReactElement } from 'react';
import { useCurrentRole } from '@/lib/use-current-role';
import { DriverDashboard } from './driver-dashboard';
import { MechanicDashboard } from './mechanic-dashboard';

// Seção do painel própria do motorista e do mecânico; os demais papéis veem indicadores e alertas.
export function RoleDashboard(): ReactElement | null {
  const role = useCurrentRole();
  if (role === 'driver') return <DriverDashboard />;
  if (role === 'mechanic') return <MechanicDashboard />;
  return null;
}
