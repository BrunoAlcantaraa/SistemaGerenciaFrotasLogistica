export const USER_ROLES = ['admin', 'fleet_manager', 'operator', 'driver', 'mechanic'] as const;

export type UserRole = (typeof USER_ROLES)[number];

// Por enquanto todos começam no painel; cada fase leva o papel para a tela principal dele.
export const ROLE_HOME: Record<UserRole, string> = {
  admin: '/painel',
  fleet_manager: '/painel',
  operator: '/painel',
  driver: '/painel',
  mechanic: '/painel',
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
