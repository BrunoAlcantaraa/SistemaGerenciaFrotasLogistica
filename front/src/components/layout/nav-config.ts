import {
  Fuel,
  IdCard,
  LayoutDashboard,
  MapPinned,
  Package,
  Route,
  Truck,
  Users,
  Warehouse,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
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

const VEHICLES: NavItem = { label: 'Veículos', title: 'Veículos', href: '/veiculos', icon: Truck };

const DRIVERS: NavItem = {
  label: 'Motoristas',
  title: 'Motoristas',
  href: '/motoristas',
  icon: IdCard,
};

const DISTRIBUTION_CENTERS: NavItem = {
  label: 'Centros de distribuição',
  tabLabel: 'Centros',
  title: 'Centros de distribuição',
  href: '/centros',
  icon: Warehouse,
};

const USERS: NavItem = { label: 'Usuários', title: 'Usuários', href: '/usuarios', icon: Users };

const ROUTES: NavItem = { label: 'Rotas', title: 'Rotas', href: '/rotas', icon: Route };

const DELIVERIES: NavItem = {
  label: 'Entregas',
  title: 'Entregas',
  href: '/entregas',
  icon: Package,
};

const TRACKING: NavItem = {
  label: 'Rastreamento',
  title: 'Rastreamento',
  href: '/rastreamento',
  icon: MapPinned,
};

const MAINTENANCES: NavItem = {
  label: 'Manutenções',
  title: 'Manutenções',
  href: '/manutencoes',
  icon: Wrench,
};

const REFUELINGS: NavItem = {
  label: 'Abastecimentos',
  title: 'Abastecimentos',
  href: '/abastecimentos',
  icon: Fuel,
};

const MY_ROUTES: NavItem = {
  label: 'Minhas rotas',
  tabLabel: 'Rotas',
  title: 'Minhas rotas',
  href: '/minhas-rotas',
  icon: Route,
  inBottomBar: true,
};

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
  ],
  operator: [DASHBOARD, TRACKING, ROUTES, DELIVERIES, VEHICLES, DRIVERS, DISTRIBUTION_CENTERS],
  driver: [MY_ROUTES, DASHBOARD],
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
