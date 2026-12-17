import type { ReactElement } from 'react';
import type { SessionUser } from '@/stores/session-store';
import { Brand } from './brand';
import { SidebarItem } from './sidebar-item';
import type { NavItem } from './nav-config';
import { UserMenu } from './user-menu';

type SidebarProps = {
  user: SessionUser;
  navItems: readonly NavItem[];
  activeHref: string | undefined;
  onNavigate: () => void;
};

export function Sidebar({ user, navItems, activeHref, onNavigate }: SidebarProps): ReactElement {
  return (
    <div className="flex h-full flex-col justify-between gap-8 px-4 pt-[18px] pb-6">
      <div className="flex flex-col gap-8">
        <div className="px-2">
          <Brand />
        </div>
        <nav aria-label="Principal">
          <ul className="flex flex-col gap-0.5">
            {navItems.map((item) => (
              <SidebarItem
                key={item.href}
                item={item}
                isActive={item.href === activeHref}
                onNavigate={onNavigate}
              />
            ))}
          </ul>
        </nav>
      </div>
      <div className="w-full">
        <UserMenu user={user} />
      </div>
    </div>
  );
}
