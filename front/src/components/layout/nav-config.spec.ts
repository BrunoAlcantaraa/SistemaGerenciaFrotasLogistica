import { describe, expect, it } from 'vitest';
import { USER_ROLES } from '@/lib/roles';
import { NAV_ITEMS, findActiveNavItem, getAllowedRoles, isPathWithin } from './nav-config';

describe('nav-config', () => {
  it('libera o painel para todos os papéis', () => {
    expect(getAllowedRoles('/painel')).toEqual(USER_ROLES);
  });

  it('bloqueia rota sem regra (falha fechada)', () => {
    expect(getAllowedRoles('/rota-desconhecida')).toEqual([]);
  });

  it('todo papel tem o painel no menu', () => {
    for (const role of USER_ROLES) {
      expect(NAV_ITEMS[role].some((item) => item.href === '/painel')).toBe(true);
    }
  });

  it('marca o item pelo prefixo da rota', () => {
    expect(findActiveNavItem(NAV_ITEMS.admin, '/painel')?.label).toBe('Painel');
    expect(findActiveNavItem(NAV_ITEMS.admin, '/outra')).toBeUndefined();
  });

  it('não confunde prefixos parecidos', () => {
    expect(isPathWithin('/painel/x', '/painel')).toBe(true);
    expect(isPathWithin('/painelx', '/painel')).toBe(false);
  });
});
