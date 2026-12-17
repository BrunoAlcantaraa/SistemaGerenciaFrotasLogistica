import { Badge } from '@/components/ui/badge';
import type { DataColumn } from '@/components/ui/data-table';
import type { DistributionCenter } from '../schemas/distribution-center-schema';

const coordinateFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 5 });

export const DISTRIBUTION_CENTER_COLUMNS: readonly DataColumn<DistributionCenter>[] = [
  {
    key: 'center',
    header: 'Centro',
    cell: (center) => (
      <span className="flex flex-col">
        <span className="text-sm font-semibold text-foreground">{center.name}</span>
        <span className="text-xs text-muted">
          {center.city} / {center.state}
        </span>
      </span>
    ),
  },
  {
    key: 'address',
    header: 'Endereço',
    hideOnMobile: true,
    cell: (center) => <span className="text-sm">{center.address}</span>,
  },
  {
    key: 'coordinates',
    header: 'Coordenadas',
    hideOnMobile: true,
    cell: (center) => (
      <span className="font-mono text-xs text-muted">
        {coordinateFormatter.format(center.latitude)},{' '}
        {coordinateFormatter.format(center.longitude)}
      </span>
    ),
  },
  {
    key: 'status',
    header: 'Situação',
    cell: (center) => (
      <Badge tone={center.isActive ? 'success' : 'neutral'} dot>
        {center.isActive ? 'Ativo' : 'Inativo'}
      </Badge>
    ),
  },
];
