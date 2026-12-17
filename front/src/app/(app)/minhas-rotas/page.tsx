import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { MyRoutesScreen } from '@/features/routes';

export const metadata: Metadata = { title: 'Minhas rotas' };

export default function MinhasRotasPage(): ReactElement {
  return <MyRoutesScreen />;
}
