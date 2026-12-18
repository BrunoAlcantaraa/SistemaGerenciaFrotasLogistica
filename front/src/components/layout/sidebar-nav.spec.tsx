import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NAV_ITEMS } from './nav-config';
import { SidebarNav } from './sidebar-nav';

function renderAdminNav(activeHref: string): void {
  render(<SidebarNav navItems={NAV_ITEMS.admin} activeHref={activeHref} onNavigate={() => {}} />);
}

describe('SidebarNav', () => {
  it('abre sozinha só a categoria da página atual', () => {
    renderAdminNav('/veiculos');
    expect(screen.getByRole('button', { name: 'Frota' }).getAttribute('aria-expanded')).toBe(
      'true',
    );
    expect(screen.getByRole('link', { name: 'Veículos' }).getAttribute('aria-current')).toBe(
      'page',
    );
    expect(screen.getByRole('button', { name: 'Operação' }).getAttribute('aria-expanded')).toBe(
      'false',
    );
    expect(screen.queryByRole('link', { name: 'Rotas' })).toBeNull();
  });

  it('o clique abre e fecha a categoria, inclusive a da página atual', () => {
    renderAdminNav('/veiculos');
    fireEvent.click(screen.getByRole('button', { name: 'Operação' }));
    expect(screen.getByRole('link', { name: 'Rotas' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Frota' }));
    expect(screen.queryByRole('link', { name: 'Veículos' })).toBeNull();
  });

  it('itens soltos (painel e relatórios) ficam sempre visíveis', () => {
    renderAdminNav('/painel');
    expect(screen.getByRole('link', { name: 'Painel' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Relatórios' })).toBeTruthy();
  });
});
