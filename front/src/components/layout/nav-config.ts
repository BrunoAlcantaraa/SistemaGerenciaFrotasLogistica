import { LayoutDashboard, type LucideIcon } from 'lucide-react';
import { USER_ROLES, type UserRole } from '@/lib/roles';

export type NavItem = {
  // Sidebar e, quando não há tabLabel, a barra inferior.
  label: string;
  // Rótulo curto só da barra inferior.
  tabLabel?: string;
  // Folha do breadcrumb e título do cabeçalho mobile.
  title: string;
  href: string;
  icon: LucideIcon;
  // Rotas filhas que mantêm o item ativo sem estar sob o href.
  extraPrefixes?: readonly string[];
  // Itens que também aparecem na barra inferior (celular do motorista).
  inBottomBar?: boolean;
};

export const LOGIN_PATH = '/login';

const DASHBOARD: NavItem = {
  label: 'Painel',
  title: 'Painel',
  href: '/painel',
  icon: LayoutDashboard,
};

// Cada módulo novo acrescenta aqui os itens dos papéis que o usam.
export const NAV_ITEMS: Record<UserRole, readonly NavItem[]> = {
  admin: [DASHBOARD],
  fleet_manager: [DASHBOARD],
  operator: [DASHBOARD],
  driver: [DASHBOARD],
  mechanic: [DASHBOARD],
};

type RouteAccess = {
  prefix: string;
  roles: readonly UserRole[];
};

const NO_ROLES: readonly UserRole[] = [];

// Rota sem regra aqui fica bloqueada para todos (falha fechada): nova página de (app) precisa ser cadastrada.
const ROUTE_ACCESS: readonly RouteAccess[] = [{ prefix: '/painel', roles: USER_ROLES }];

export function isPathWithin(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function getAllowedRoles(pathname: string): readonly UserRole[] {
  const rule = ROUTE_ACCESS.find((access) => isPathWithin(pathname, access.prefix));
  return rule?.roles ?? NO_ROLES;
}

// Vale o prefixo mais específico (href ou extraPrefixes).
export function findActiveNavItem(
  items: readonly NavItem[],
  pathname: string,
): NavItem | undefined {
  return items
    .flatMap((item) =>
      [item.href, ...(item.extraPrefixes ?? [])]
        .filter((prefix) => isPathWithin(pathname, prefix))
        .map((prefix) => ({ item, length: prefix.length })),
    )
    .sort((a, b) => b.length - a.length)
    .at(0)?.item;
}
