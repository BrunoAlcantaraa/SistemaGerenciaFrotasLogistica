export enum UserRole {
  Admin = 'admin',
  FleetManager = 'fleet_manager',
  Operator = 'operator',
  Driver = 'driver',
  Mechanic = 'mechanic',
}

const USER_ROLES: readonly string[] = Object.values(UserRole);

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && USER_ROLES.includes(value);
}
