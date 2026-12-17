import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { PageHeader } from '@/components/ui/page-header';

export const metadata: Metadata = { title: 'Painel' };

export default function PainelPage(): ReactElement {
  return <PageHeader title="Painel" subtitle="Visão geral da operação" />;
}
