import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { ReportsScreen } from '@/features/reports';

export const metadata: Metadata = { title: 'Relatórios' };

export default function RelatoriosPage(): ReactElement {
  return <ReportsScreen />;
}
