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

  it('libera cada cadastro só para quem o usa', () => {
    expect(getAllowedRoles('/usuarios')).toEqual(['admin']);
    expect(getAllowedRoles('/veiculos')).toContain('mechanic');
    expect(getAllowedRoles('/motoristas')).not.toContain('driver');
  });

  it('todo item do menu tem regra de acesso para o papel que o vê', () => {
    for (const role of USER_ROLES) {
      for (const item of NAV_ITEMS[role]) {
        expect(getAllowedRoles(item.href)).toContain(role);
      }
    }
  });

  it('só o motorista tem barra inferior, com as rotas e o painel', () => {
    const bottomBar = (role: (typeof USER_ROLES)[number]): string[] =>
      NAV_ITEMS[role].filter((item) => item.inBottomBar === true).map((item) => item.href);
    expect(bottomBar('driver')).toEqual(['/minhas-rotas', '/painel']);
    for (const role of USER_ROLES.filter((other) => other !== 'driver')) {
      expect(bottomBar(role)).toEqual([]);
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
