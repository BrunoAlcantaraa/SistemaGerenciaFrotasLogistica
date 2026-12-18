import type { LucideIcon } from 'lucide-react';
import { NAV_GROUPS, type NavGroupId, type NavItem } from './nav-items';

/** Menus menores que isso ficam numa lista simples: agrupar só daria cliques a mais. */
export const GROUPED_MENU_MIN_ITEMS = 7;
const MIN_ITEMS_PER_GROUP = 2;

export type NavGroupSection = {
  kind: 'group';
  id: NavGroupId;
  label: string;
  icon: LucideIcon;
  items: NavItem[];
};

export type NavSection = { kind: 'item'; item: NavItem } | NavGroupSection;

function groupSizes(items: readonly NavItem[]): Map<NavGroupId, number> {
  const sizes = new Map<NavGroupId, number>();
  for (const { group } of items) {
    if (group !== undefined) sizes.set(group, (sizes.get(group) ?? 0) + 1);
  }
  return sizes;
}

/**
 * Seções do menu lateral, na ordem dos itens: cada categoria entra onde aparece o primeiro item
 * dela. Categoria que teria um item só (para aquele papel) vira item solto.
 */
export function buildNavSections(items: readonly NavItem[]): NavSection[] {
  if (items.length < GROUPED_MENU_MIN_ITEMS) return items.map((item) => ({ kind: 'item', item }));
  const sizes = groupSizes(items);
  const sections: NavSection[] = [];
  const groups = new Map<NavGroupId, NavGroupSection>();
  for (const item of items) {
    const { group } = item;
    if (group === undefined || (sizes.get(group) ?? 0) < MIN_ITEMS_PER_GROUP) {
      sections.push({ kind: 'item', item });
      continue;
    }
    const existing = groups.get(group);
    if (existing === undefined) {
      const section: NavGroupSection = {
        kind: 'group',
        id: group,
        ...NAV_GROUPS[group],
        items: [item],
      };
      groups.set(group, section);
      sections.push(section);
    } else {
      existing.items.push(item);
    }
  }
  return sections;
}
