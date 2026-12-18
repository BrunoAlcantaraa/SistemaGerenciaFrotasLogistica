// Itens do menu; quais papéis veem cada um fica em nav-config.ts.
import {
  ChartColumn,
  ClipboardList,
  Fuel,
  IdCard,
  LayoutDashboard,
  MapPinned,
  Package,
  Route,
  Truck,
  Users,
  Warehouse,
  Waypoints,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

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
  // Categoria do menu lateral (ver nav-sections.ts); sem ela, o item fica solto.
  group?: NavGroupId;
};

export type NavGroupId = 'operation' | 'fleet' | 'registry';

export const NAV_GROUPS: Readonly<Record<NavGroupId, { label: string; icon: LucideIcon }>> = {
  operation: { label: 'Operação', icon: Waypoints },
  fleet: { label: 'Frota', icon: Truck },
  registry: { label: 'Cadastros', icon: ClipboardList },
};

export const DASHBOARD: NavItem = {
  label: 'Painel',
  title: 'Painel',
  href: '/painel',
  icon: LayoutDashboard,
};

// O motorista usa o celular: o painel dele também fica na barra inferior.
export const DRIVER_DASHBOARD: NavItem = { ...DASHBOARD, inBottomBar: true };

export const VEHICLES: NavItem = {
  label: 'Veículos',
  title: 'Veículos',
  href: '/veiculos',
  icon: Truck,
  group: 'fleet',
};

export const DRIVERS: NavItem = {
  label: 'Motoristas',
  title: 'Motoristas',
  href: '/motoristas',
  icon: IdCard,
  group: 'registry',
};

export const DISTRIBUTION_CENTERS: NavItem = {
  label: 'Centros de distribuição',
  tabLabel: 'Centros',
  title: 'Centros de distribuição',
  href: '/centros',
  icon: Warehouse,
  group: 'registry',
};

export const USERS: NavItem = {
  label: 'Usuários',
  title: 'Usuários',
  href: '/usuarios',
  icon: Users,
  group: 'registry',
};

export const ROUTES: NavItem = {
  label: 'Rotas',
  title: 'Rotas',
  href: '/rotas',
  icon: Route,
  group: 'operation',
};

export const DELIVERIES: NavItem = {
  label: 'Entregas',
  title: 'Entregas',
  href: '/entregas',
  icon: Package,
  group: 'operation',
};

export const TRACKING: NavItem = {
  label: 'Rastreamento',
  title: 'Rastreamento',
  href: '/rastreamento',
  icon: MapPinned,
  group: 'operation',
};

export const MAINTENANCES: NavItem = {
  label: 'Manutenções',
  title: 'Manutenções',
  href: '/manutencoes',
  icon: Wrench,
  group: 'fleet',
};

export const REFUELINGS: NavItem = {
  label: 'Abastecimentos',
  title: 'Abastecimentos',
  href: '/abastecimentos',
  icon: Fuel,
  group: 'fleet',
};

export const REPORTS: NavItem = {
  label: 'Relatórios',
  title: 'Relatórios',
  href: '/relatorios',
  icon: ChartColumn,
};

export const MY_ROUTES: NavItem = {
  label: 'Minhas rotas',
  tabLabel: 'Rotas',
  title: 'Minhas rotas',
  href: '/minhas-rotas',
  icon: Route,
  inBottomBar: true,
};
