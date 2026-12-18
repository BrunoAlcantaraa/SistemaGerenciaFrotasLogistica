'use client';

import { ChevronDown } from 'lucide-react';
import { useId, type ReactElement } from 'react';
import { cn } from '@/lib/cn';
import type { NavGroupSection } from './nav-sections';
import { SidebarItem } from './sidebar-item';

type SidebarGroupProps = {
  group: NavGroupSection;
  activeHref: string | undefined;
  isOpen: boolean;
  onToggle: () => void;
  onNavigate: () => void;
};

// Categoria do menu que abre e fecha; os itens ficam recuados, ligados por uma linha-guia.
export function SidebarGroup({
  group,
  activeHref,
  isOpen,
  onToggle,
  onNavigate,
}: SidebarGroupProps): ReactElement {
  const listId = useId();
  const Icon = group.icon;
  const hasActive = group.items.some((item) => item.href === activeHref);
  return (
    <li>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={onToggle}
        className={cn(
          'flex h-9 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-[13.5px] font-medium transition-colors',
          hasActive ? 'text-foreground' : 'text-muted hover:text-foreground',
        )}
      >
        <Icon aria-hidden className={cn('size-4 shrink-0', hasActive && 'text-primary')} />
        <span className="flex-1 text-left">{group.label}</span>
        <ChevronDown
          aria-hidden
          className={cn('size-4 shrink-0 transition-transform', isOpen && 'rotate-180')}
        />
      </button>
      <ul
        id={listId}
        hidden={!isOpen}
        className="mt-0.5 ml-5 flex flex-col gap-0.5 border-l border-border pl-2"
      >
        {group.items.map((item) => (
          <SidebarItem
            key={item.href}
            item={item}
            isActive={item.href === activeHref}
            showIcon={false}
            onNavigate={onNavigate}
          />
        ))}
      </ul>
    </li>
  );
}
