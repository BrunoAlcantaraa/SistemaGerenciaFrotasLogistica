import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { VehiclesScreen } from '@/features/vehicles';

export const metadata: Metadata = { title: 'Veículos' };

export default function VeiculosPage(): ReactElement {
  return <VehiclesScreen />;
}
