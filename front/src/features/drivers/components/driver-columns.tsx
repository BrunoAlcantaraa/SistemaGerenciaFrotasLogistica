import { Badge } from '@/components/ui/badge';
import type { DataColumn } from '@/components/ui/data-table';
import { ExpiryBadge } from '@/components/ui/expiry-badge';
import { formatCpf, formatPhone } from '@/lib/documents';
import type { Driver } from '../schemas/driver-schema';

export const DRIVER_COLUMNS: readonly DataColumn<Driver>[] = [
  {
    key: 'driver',
    header: 'Motorista',
    cell: (driver) => (
      <span className="flex flex-col">
        <span className="text-sm font-semibold text-foreground">{driver.name}</span>
        <span className="text-xs text-muted">{driver.email}</span>
      </span>
    ),
  },
  {
    key: 'documents',
    header: 'CPF / telefone',
    hideOnMobile: true,
    cell: (driver) => (
      <span className="flex flex-col text-sm">
        {formatCpf(driver.cpf)}
        <span className="text-xs text-muted">
          {driver.phone === null ? 'Sem telefone' : formatPhone(driver.phone)}
        </span>
      </span>
    ),
  },
  {
    key: 'license',
    header: 'CNH',
    hideOnMobile: true,
    cell: (driver) => (
      <span className="flex flex-col text-sm">
        Categoria {driver.licenseCategory}
        <span className="font-mono text-xs text-muted">{driver.licenseNumber}</span>
      </span>
    ),
  },
  {
    key: 'licenseExpiresOn',
    header: 'Validade da CNH',
    cell: (driver) => <ExpiryBadge expiresOn={driver.licenseExpiresOn} />,
  },
  {
    key: 'status',
    header: 'Situação',
    hideOnMobile: true,
    cell: (driver) => (
      <Badge tone={driver.isActive ? 'success' : 'neutral'} dot>
        {driver.isActive ? 'Ativo' : 'Inativo'}
      </Badge>
    ),
  },
];
