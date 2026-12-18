import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { RoutesScreen } from '@/features/routes';

export const metadata: Metadata = { title: 'Rotas' };

export default function RotasPage(): ReactElement {
  return <RoutesScreen />;
}
