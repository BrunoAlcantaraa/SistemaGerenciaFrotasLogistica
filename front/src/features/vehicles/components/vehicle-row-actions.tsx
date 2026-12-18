import type { ReactElement } from 'react';
import { RowActions } from '@/components/ui/row-actions';
import { DocumentsButton, type DocumentOwner } from '@/features/documents';
import type { Vehicle } from '../schemas/vehicle-schema';

type VehicleRowActionsProps = {
  vehicle: Vehicle;
  canManage: boolean;
  onEdit: (vehicle: Vehicle) => void;
  onToggle: (vehicle: Vehicle) => void;
  onDocuments: (owner: DocumentOwner) => void;
};

// Documentos (quem consulta) + editar e ativar/desativar (gestor e admin).
export function VehicleRowActions({
  vehicle,
  canManage,
  onEdit,
  onToggle,
  onDocuments,
}: VehicleRowActionsProps): ReactElement {
  return (
    <RowActions
      name={vehicle.plate}
      isInactive={vehicle.status === 'inactive'}
      canEdit={canManage}
      onEdit={() => onEdit(vehicle)}
      onToggle={() => onToggle(vehicle)}
      leading={
        <DocumentsButton
          name={vehicle.plate}
          onClick={() => onDocuments({ kind: 'vehicle', id: vehicle.id, name: vehicle.plate })}
        />
      }
    />
  );
}
