import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { MaintenancesScreen } from '@/features/maintenances';

export const metadata: Metadata = { title: 'Manutenções' };

export default function ManutencoesPage(): ReactElement {
  return <MaintenancesScreen />;
}
