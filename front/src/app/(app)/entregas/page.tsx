import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { DeliveriesScreen } from '@/features/routes';

export const metadata: Metadata = { title: 'Entregas' };

export default function EntregasPage(): ReactElement {
  return <DeliveriesScreen />;
}
