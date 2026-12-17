import type { UserRole } from '@/lib/roles';
import { useSessionStore } from '@/stores/session-store';

/** Papel do usuário logado (undefined enquanto a sessão não foi confirmada). */
export function useCurrentRole(): UserRole | undefined {
  return useSessionStore((state) => state.user?.role);
}

/** Indica se o usuário logado tem um dos papéis. */
export function useHasRole(roles: readonly UserRole[]): boolean {
  const role = useCurrentRole();
  return role !== undefined && roles.includes(role);
}
