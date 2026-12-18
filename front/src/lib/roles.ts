export const USER_ROLES = ['admin', 'fleet_manager', 'operator', 'driver', 'mechanic'] as const;

export type UserRole = (typeof USER_ROLES)[number];

// Tela inicial de cada papel depois do login.
export const ROLE_HOME: Record<UserRole, string> = {
  admin: '/painel',
  fleet_manager: '/painel',
  operator: '/painel',
  driver: '/minhas-rotas',
  mechanic: '/manutencoes',
};

export const ROLE_LABEL: Record<UserRole, string> = {
  admin: 'Administrador',
  fleet_manager: 'Gestor de frota',
  operator: 'Operador logístico',
  driver: 'Motorista',
  mechanic: 'Mecânico',
};

// Primeiro nível da trilha de navegação (desktop).
export const ROLE_CRUMB_LABEL: Record<UserRole, string> = {
  admin: 'Admin',
  fleet_manager: 'Gestão',
  operator: 'Operação',
  driver: 'Motorista',
  mechanic: 'Oficina',
};
