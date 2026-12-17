'use client';

import { CircleAlert, type LucideIcon } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import type { Submission } from '@/lib/submission';
import { Button } from './button';
import { Dialog } from './dialog';

type ConfirmDialogProps = {
  isOpen: boolean;
  title: string;
  icon: LucideIcon;
  confirmLabel: string;
  tone?: 'primary' | 'danger' | undefined;
  submission: Submission;
  onCancel: () => void;
  children: ReactNode;
};

// Confirmação de ação (excluir, desativar…): o erro da API aparece no próprio diálogo.
export function ConfirmDialog({
  isOpen,
  title,
  icon,
  confirmLabel,
  tone = 'danger',
  submission,
  onCancel,
  children,
}: ConfirmDialogProps): ReactElement {
  return (
    <Dialog
      open={isOpen}
      onClose={onCancel}
      title={title}
      icon={icon}
      footer={
        <>
          <Button
            variant="secondary"
            className="flex-1"
            disabled={submission.isPending}
            onClick={onCancel}
          >
            Cancelar
          </Button>
          <Button
            variant={tone}
            className="flex-1"
            isLoading={submission.isPending}
            onClick={submission.submit}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      {children}
      {submission.error ? (
        <p role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
          <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
          {submission.error}
        </p>
      ) : null}
    </Dialog>
  );
}
