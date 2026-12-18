import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { RouteFormScreen } from '@/features/routes';

export const metadata: Metadata = { title: 'Nova rota' };

export default function NovaRotaPage(): ReactElement {
  return <RouteFormScreen />;
}
