import { Power } from 'lucide-react';
import type { ReactElement } from 'react';
import type { ConfirmActionResult } from '@/lib/use-confirm-action';
import { ConfirmDialog } from './confirm-dialog';

type ActiveToggleDialogProps<T> = {
  toggle: ConfirmActionResult<T>;
  // Ex.: "motorista"; vai no título.
  noun: string;
  isActive: (target: T) => boolean;
  describe: (target: T, isReactivating: boolean) => string;
};

// Confirmação de desativar/reativar dos cadastros que usam a flag isActive.
export function ActiveToggleDialog<T>({
  toggle,
  noun,
  isActive,
  describe,
}: ActiveToggleDialogProps<T>): ReactElement {
  const target = toggle.target;
  const isReactivating = target !== undefined && !isActive(target);
  return (
    <ConfirmDialog
      isOpen={toggle.isOpen}
      title={isReactivating ? `Reativar ${noun}` : `Desativar ${noun}`}
      icon={Power}
      confirmLabel={isReactivating ? 'Reativar' : 'Desativar'}
      tone={isReactivating ? 'primary' : 'danger'}
      submission={toggle.submission}
      onCancel={toggle.cancel}
    >
      {target === undefined ? null : describe(target, isReactivating)}
    </ConfirmDialog>
  );
}
