import { USER_ROLES, type UserRole } from '@/lib/roles';
import {
  DASHBOARD,
  DELIVERIES,
  DISTRIBUTION_CENTERS,
  DRIVER_DASHBOARD,
  DRIVERS,
  MAINTENANCES,
  MY_ROUTES,
  REFUELINGS,
  REPORTS,
  ROUTES,
  TRACKING,
  USERS,
  VEHICLES,
  type NavItem,
} from './nav-items';

export type { NavItem } from './nav-items';

export const LOGIN_PATH = '/login';

// Cada módulo novo acrescenta aqui os itens dos papéis que o usam.
export const NAV_ITEMS: Record<UserRole, readonly NavItem[]> = {
  admin: [
    DASHBOARD,
    TRACKING,
    ROUTES,
    DELIVERIES,
    VEHICLES,
    MAINTENANCES,
    REFUELINGS,
    DRIVERS,
    DISTRIBUTION_CENTERS,
    USERS,
    REPORTS,
  ],
  fleet_manager: [
    DASHBOARD,
    TRACKING,
    ROUTES,
    DELIVERIES,
    VEHICLES,
    MAINTENANCES,
    REFUELINGS,
    DRIVERS,
    DISTRIBUTION_CENTERS,
    REPORTS,
  ],
  operator: [DASHBOARD, TRACKING, ROUTES, DELIVERIES, VEHICLES, DRIVERS, DISTRIBUTION_CENTERS],
  driver: [MY_ROUTES, DRIVER_DASHBOARD],
  mechanic: [MAINTENANCES, DASHBOARD, VEHICLES],
};

type RouteAccess = {
  prefix: string;
  roles: readonly UserRole[];
};

const NO_ROLES: readonly UserRole[] = [];
const PLANNERS: readonly UserRole[] = ['admin', 'fleet_manager', 'operator'];

// Rota sem regra aqui fica bloqueada para todos (falha fechada): nova página de (app) precisa ser cadastrada.
const ROUTE_ACCESS: readonly RouteAccess[] = [
  { prefix: '/painel', roles: USER_ROLES },
  { prefix: '/veiculos', roles: ['admin', 'fleet_manager', 'operator', 'mechanic'] },
  { prefix: '/motoristas', roles: ['admin', 'fleet_manager', 'operator'] },
  { prefix: '/centros', roles: ['admin', 'fleet_manager', 'operator'] },
  { prefix: '/usuarios', roles: ['admin'] },
  { prefix: '/rotas', roles: PLANNERS },
  { prefix: '/entregas', roles: PLANNERS },
  { prefix: '/rastreamento', roles: PLANNERS },
  { prefix: '/manutencoes', roles: ['admin', 'fleet_manager', 'mechanic'] },
  { prefix: '/abastecimentos', roles: ['admin', 'fleet_manager'] },
  { prefix: '/relatorios', roles: ['admin', 'fleet_manager'] },
  { prefix: '/minhas-rotas', roles: ['driver'] },
];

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
