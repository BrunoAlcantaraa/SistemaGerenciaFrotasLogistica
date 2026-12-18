import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { TrackingScreen } from '@/features/tracking';

export const metadata: Metadata = { title: 'Rastreamento' };

export default function RastreamentoPage(): ReactElement {
  return <TrackingScreen />;
}
