import type { LucideIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { cn } from '@/lib/cn';

type IconButtonProps = {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  tone?: 'neutral' | 'danger' | undefined;
  disabled?: boolean | undefined;
};

const TONE_CLASSES = {
  neutral: 'text-muted hover:bg-surface-2 hover:text-foreground',
  danger: 'text-danger hover:bg-danger/10',
} as const;

// Botão só com ícone (ações de linha); o rótulo vai para leitores de tela e para a dica.
export function IconButton({
  label,
  icon: Icon,
  onClick,
  tone = 'neutral',
  disabled,
}: IconButtonProps): ReactElement {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        TONE_CLASSES[tone],
      )}
    >
      <Icon aria-hidden="true" className="size-4" />
    </button>
  );
}
