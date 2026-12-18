'use client';

import { useMemo, useState, type ReactElement } from 'react';
import type { NavGroupId, NavItem } from './nav-items';
import { buildNavSections } from './nav-sections';
import { SidebarGroup } from './sidebar-group';
import { SidebarItem } from './sidebar-item';

type SidebarNavProps = {
  navItems: readonly NavItem[];
  activeHref: string | undefined;
  onNavigate: () => void;
};

// Escolha explícita de abrir ou fechar cada categoria; sem ela, abre só a da página atual.
type ExpandedGroups = Partial<Record<NavGroupId, boolean>>;

export function SidebarNav({ navItems, activeHref, onNavigate }: SidebarNavProps): ReactElement {
  const sections = useMemo(() => buildNavSections(navItems), [navItems]);
  const [expanded, setExpanded] = useState<ExpandedGroups>({});
  return (
    <nav aria-label="Principal">
      <ul className="flex flex-col gap-0.5">
        {sections.map((section) => {
          if (section.kind === 'item') {
            const { item } = section;
            return (
              <SidebarItem
                key={item.href}
                item={item}
                isActive={item.href === activeHref}
                onNavigate={onNavigate}
              />
            );
          }
          const hasActive = section.items.some((item) => item.href === activeHref);
          const isOpen = expanded[section.id] ?? hasActive;
          return (
            <SidebarGroup
              key={section.id}
              group={section}
              activeHref={activeHref}
              isOpen={isOpen}
              onToggle={() => setExpanded((current) => ({ ...current, [section.id]: !isOpen }))}
              onNavigate={onNavigate}
            />
          );
        })}
      </ul>
    </nav>
  );
}
