import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { MaintenanceDetailScreen } from '@/features/maintenances';

export const metadata: Metadata = { title: 'Manutenção' };

export default async function ManutencaoPage({
  params,
}: PageProps<'/manutencoes/[id]'>): Promise<ReactElement> {
  const { id } = await params;
  return <MaintenanceDetailScreen maintenanceId={id} />;
}
