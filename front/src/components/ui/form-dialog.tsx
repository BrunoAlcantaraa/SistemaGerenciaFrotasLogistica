'use client';

import { CircleAlert, type LucideIcon } from 'lucide-react';
import { useId, type BaseSyntheticEvent, type ReactElement, type ReactNode } from 'react';
import { Button } from './button';
import { Dialog } from './dialog';

type FormDialogProps = {
  isOpen: boolean;
  title: string;
  icon: LucideIcon;
  submitLabel: string;
  isSaving: boolean;
  saveError: string | undefined;
  onClose: () => void;
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>;
  children: ReactNode;
};

// Formulário curto em diálogo (ex.: abastecimento do motorista no celular).
export function FormDialog({
  isOpen,
  title,
  icon,
  submitLabel,
  isSaving,
  saveError,
  onClose,
  onSubmit,
  children,
}: FormDialogProps): ReactElement {
  const formId = useId();
  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title={title}
      icon={icon}
      footer={
        <>
          <Button variant="secondary" className="flex-1" disabled={isSaving} onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form={formId} className="flex-1" isLoading={isSaving}>
            {submitLabel}
          </Button>
        </>
      }
    >
      <form id={formId} noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
        {children}
        {saveError === undefined ? null : (
          <p role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
            <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
            {saveError}
          </p>
        )}
      </form>
    </Dialog>
  );
}
