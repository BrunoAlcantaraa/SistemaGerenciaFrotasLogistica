import Link from 'next/link';
import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';
import type { NavItem } from './nav-config';

type SidebarItemProps = {
  item: NavItem;
  isActive: boolean;
  onNavigate: () => void;
  // Dentro de uma categoria o ícone fica no título dela; o item aparece só com o nome.
  showIcon?: boolean | undefined;
};

export function SidebarItem({
  item,
  isActive,
  onNavigate,
  showIcon = true,
}: SidebarItemProps): ReactElement {
  const Icon = item.icon;

  return (
    <li>
      <Link
        href={item.href}
        aria-current={isActive ? 'page' : undefined}
        onClick={onNavigate}
        className={cn(
          'flex h-9 items-center gap-3 rounded-lg px-3 text-[13.5px] transition-colors',
          isActive
            ? 'bg-surface-2 font-semibold text-foreground'
            : 'font-medium text-muted hover:text-foreground',
        )}
      >
        {showIcon ? (
          <Icon aria-hidden className={cn('size-4 shrink-0', isActive && 'text-primary')} />
        ) : null}
        {item.label}
      </Link>
    </li>
  );
}
