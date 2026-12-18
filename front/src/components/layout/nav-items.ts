// Itens do menu; quais papéis veem cada um fica em nav-config.ts.
import {
  ChartColumn,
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

export const DASHBOARD: NavItem = {
  label: 'Painel',
  title: 'Painel',
  href: '/painel',
  icon: LayoutDashboard,
};

export const VEHICLES: NavItem = {
  label: 'Veículos',
  title: 'Veículos',
  href: '/veiculos',
  icon: Truck,
};

export const DRIVERS: NavItem = {
  label: 'Motoristas',
  title: 'Motoristas',
  href: '/motoristas',
  icon: IdCard,
};

export const DISTRIBUTION_CENTERS: NavItem = {
  label: 'Centros de distribuição',
  tabLabel: 'Centros',
  title: 'Centros de distribuição',
  href: '/centros',
  icon: Warehouse,
};

export const USERS: NavItem = {
  label: 'Usuários',
  title: 'Usuários',
  href: '/usuarios',
  icon: Users,
};

export const ROUTES: NavItem = { label: 'Rotas', title: 'Rotas', href: '/rotas', icon: Route };

export const DELIVERIES: NavItem = {
  label: 'Entregas',
  title: 'Entregas',
  href: '/entregas',
  icon: Package,
};

export const TRACKING: NavItem = {
  label: 'Rastreamento',
  title: 'Rastreamento',
  href: '/rastreamento',
  icon: MapPinned,
};

export const MAINTENANCES: NavItem = {
  label: 'Manutenções',
  title: 'Manutenções',
  href: '/manutencoes',
  icon: Wrench,
};

export const REFUELINGS: NavItem = {
  label: 'Abastecimentos',
  title: 'Abastecimentos',
  href: '/abastecimentos',
  icon: Fuel,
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
