import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';

export type TabOption<T extends string> = { id: T; label: string };

type TabsProps<T extends string> = {
  label: string;
  tabs: readonly TabOption<T>[];
  active: T;
  onChange: (id: T) => void;
};

// Abas simples (botões com role="tab"); o conteúdo fica com quem usa.
export function Tabs<T extends string>({
  label,
  tabs,
  active,
  onChange,
}: TabsProps<T>): ReactElement {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex w-fit gap-1 rounded-xl border border-border bg-surface p-1"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={cn(
              'cursor-pointer rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors',
              isActive
                ? 'bg-primary text-primary-foreground'
                : 'text-muted hover:bg-surface-2 hover:text-foreground',
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
