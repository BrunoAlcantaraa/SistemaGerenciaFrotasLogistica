import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { DistributionCentersScreen } from '@/features/distribution-centers';

export const metadata: Metadata = { title: 'Centros de distribuição' };

export default function CentrosPage(): ReactElement {
  return <DistributionCentersScreen />;
}
