import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { AlertsSection } from '@/features/alerts';
import { RoleDashboard } from '@/features/dashboard';
import { IndicatorsSection } from '@/features/reports';

export const metadata: Metadata = { title: 'Painel' };

export default function PainelPage(): ReactElement {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Painel" subtitle="Visão geral da operação" />
      <RoleDashboard />
      <IndicatorsSection />
      <AlertsSection />
    </div>
  );
}
