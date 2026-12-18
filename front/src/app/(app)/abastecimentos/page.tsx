import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { RefuelingsScreen } from '@/features/refuelings';

export const metadata: Metadata = { title: 'Abastecimentos' };

export default function AbastecimentosPage(): ReactElement {
  return <RefuelingsScreen />;
}
