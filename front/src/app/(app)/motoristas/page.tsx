import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { DriversScreen } from '@/features/drivers';

export const metadata: Metadata = { title: 'Motoristas' };

export default function MotoristasPage(): ReactElement {
  return <DriversScreen />;
}
