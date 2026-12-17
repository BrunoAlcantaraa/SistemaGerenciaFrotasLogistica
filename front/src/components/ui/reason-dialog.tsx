import { Ban } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import type { Submission } from '@/lib/submission';
import { ConfirmDialog } from './confirm-dialog';
import { Field } from './field';
import { Textarea } from './textarea';

type ReasonDialogProps = {
  isOpen: boolean;
  title: string;
  confirmLabel: string;
  submission: Submission;
  onCancel: () => void;
  reason: string;
  onReasonChange: (value: string) => void;
  children: ReactNode;
};

// Confirmação de cancelamento que exige o motivo (fica registrado na entrega/rota).
export function ReasonDialog({
  reason,
  onReasonChange,
  children,
  ...dialog
}: ReasonDialogProps): ReactElement {
  return (
    <ConfirmDialog {...dialog} icon={Ban} tone="danger">
      {children}
      <Field label="Motivo">
        {(controlProps) => (
          <Textarea
            {...controlProps}
            maxLength={200}
            placeholder="Ex.: cliente ausente, endereço não encontrado"
            value={reason}
            onChange={(event) => onReasonChange(event.target.value)}
          />
        )}
      </Field>
    </ConfirmDialog>
  );
}
