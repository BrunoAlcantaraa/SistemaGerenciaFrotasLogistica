import { describe, expect, it } from 'vitest';
import { NAV_ITEMS } from './nav-config';
import { buildNavSections, type NavSection } from './nav-sections';

// "Painel", "Operação: Rastreamento, Rotas, Entregas"… para comparar a estrutura de um jeito legível.
function outline(sections: readonly NavSection[]): string[] {
  return sections.map((section) =>
    section.kind === 'item'
      ? section.item.label
      : `${section.label}: ${section.items.map((item) => item.label).join(', ')}`,
  );
}

describe('buildNavSections', () => {
  it('admin: painel, três categorias e relatórios', () => {
    expect(outline(buildNavSections(NAV_ITEMS.admin))).toEqual([
      'Painel',
      'Operação: Rastreamento, Rotas, Entregas',
      'Frota: Veículos, Manutenções, Abastecimentos',
      'Cadastros: Motoristas, Centros de distribuição, Usuários',
      'Relatórios',
    ]);
  });

  it('operador: categoria com um item só vira item solto', () => {
    expect(outline(buildNavSections(NAV_ITEMS.operator))).toEqual([
      'Painel',
      'Operação: Rastreamento, Rotas, Entregas',
      'Veículos',
      'Cadastros: Motoristas, Centros de distribuição',
    ]);
  });

  it('menus curtos (motorista e mecânico) continuam em lista simples', () => {
    expect(outline(buildNavSections(NAV_ITEMS.mechanic))).toEqual([
      'Painel',
      'Manutenções',
      'Veículos',
    ]);
    expect(buildNavSections(NAV_ITEMS.driver).every((section) => section.kind === 'item')).toBe(
      true,
    );
  });
});
