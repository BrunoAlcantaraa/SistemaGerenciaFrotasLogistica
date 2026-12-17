import { Badge } from '@/components/ui/badge';
import type { DataColumn } from '@/components/ui/data-table';
import { formatPhone } from '@/lib/documents';
import { ROLE_LABEL } from '@/lib/roles';
import type { User } from '../schemas/user-schema';

export const USER_COLUMNS: readonly DataColumn<User>[] = [
  {
    key: 'user',
    header: 'Usuário',
    cell: (user) => (
      <span className="flex flex-col">
        <span className="text-sm font-semibold text-foreground">{user.name}</span>
        <span className="text-xs text-muted">{user.email}</span>
      </span>
    ),
  },
  {
    key: 'role',
    header: 'Papel',
    cell: (user) => <Badge tone="neutral">{ROLE_LABEL[user.role]}</Badge>,
  },
  {
    key: 'phone',
    header: 'Telefone',
    hideOnMobile: true,
    cell: (user) => (
      <span className="text-sm">{user.phone === null ? '—' : formatPhone(user.phone)}</span>
    ),
  },
  {
    key: 'status',
    header: 'Situação',
    hideOnMobile: true,
    cell: (user) => (
      <Badge tone={user.isActive ? 'success' : 'neutral'} dot>
        {user.isActive ? 'Ativo' : 'Inativo'}
      </Badge>
    ),
  },
];
