import type { ReactElement } from 'react';
import type { SessionUser } from '@/stores/session-store';
import { Brand } from './brand';
import type { NavItem } from './nav-config';
import { SidebarNav } from './sidebar-nav';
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
        <SidebarNav navItems={navItems} activeHref={activeHref} onNavigate={onNavigate} />
      </div>
      <div className="w-full">
        <UserMenu user={user} />
      </div>
    </div>
  );
}
