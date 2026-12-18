import type { ReactElement } from 'react';
import { RowActions } from '@/components/ui/row-actions';
import { DocumentsButton, type DocumentOwner } from '@/features/documents';
import type { Driver } from '../schemas/driver-schema';

type DriverRowActionsProps = {
  driver: Driver;
  canManage: boolean;
  onEdit: (driver: Driver) => void;
  onToggle: (driver: Driver) => void;
  onDocuments: (owner: DocumentOwner) => void;
};

// Documentos (quem consulta) + editar e ativar/desativar (gestor e admin).
export function DriverRowActions({
  driver,
  canManage,
  onEdit,
  onToggle,
  onDocuments,
}: DriverRowActionsProps): ReactElement {
  return (
    <RowActions
      name={driver.name}
      isInactive={!driver.isActive}
      canEdit={canManage}
      onEdit={() => onEdit(driver)}
      onToggle={() => onToggle(driver)}
      leading={
        <DocumentsButton
          name={driver.name}
          onClick={() => onDocuments({ kind: 'driver', id: driver.id, name: driver.name })}
        />
      }
    />
  );
}
