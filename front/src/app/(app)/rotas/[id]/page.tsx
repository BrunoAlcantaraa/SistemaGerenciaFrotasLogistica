import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { RouteDetailScreen } from '@/features/routes';

export const metadata: Metadata = { title: 'Rota' };

export default async function RotaPage({
  params,
}: PageProps<'/rotas/[id]'>): Promise<ReactElement> {
  const { id } = await params;
  return <RouteDetailScreen routeId={id} viewer="planner" />;
}
