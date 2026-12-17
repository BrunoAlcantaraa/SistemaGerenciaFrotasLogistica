import { Pencil, Power } from 'lucide-react';
import type { ReactElement } from 'react';
import { IconButton } from './icon-button';

type RowActionsProps = {
  // Nome do item nas descrições dos botões (leitor de tela).
  name: string;
  isInactive: boolean;
  onEdit: () => void;
  onToggle: () => void;
};

// Editar e ativar/desativar, no fim de cada linha das tabelas de cadastro.
export function RowActions({ name, isInactive, onEdit, onToggle }: RowActionsProps): ReactElement {
  return (
    <div className="flex justify-end gap-1">
      <IconButton label={`Editar ${name}`} icon={Pencil} onClick={onEdit} />
      <IconButton
        label={isInactive ? `Reativar ${name}` : `Desativar ${name}`}
        icon={Power}
        tone={isInactive ? 'neutral' : 'danger'}
        onClick={onToggle}
      />
    </div>
  );
}
