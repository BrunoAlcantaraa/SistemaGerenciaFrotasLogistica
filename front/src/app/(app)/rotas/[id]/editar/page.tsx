import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { RouteFormScreen } from '@/features/routes';

export const metadata: Metadata = { title: 'Editar rota' };

export default async function EditarRotaPage({
  params,
}: PageProps<'/rotas/[id]/editar'>): Promise<ReactElement> {
  const { id } = await params;
  return <RouteFormScreen routeId={id} />;
}
