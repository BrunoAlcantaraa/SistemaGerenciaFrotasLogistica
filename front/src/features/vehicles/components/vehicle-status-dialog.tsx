import { Power } from 'lucide-react';
import type { ReactElement } from 'react';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import type { ConfirmActionResult } from '@/lib/use-confirm-action';
import type { Vehicle } from '../schemas/vehicle-schema';

type VehicleStatusDialogProps = {
  toggle: ConfirmActionResult<Vehicle>;
};

export function VehicleStatusDialog({ toggle }: VehicleStatusDialogProps): ReactElement {
  const plate = toggle.target?.plate ?? '';
  const isReactivating = toggle.target?.status === 'inactive';
  return (
    <ConfirmDialog
      isOpen={toggle.isOpen}
      title={isReactivating ? 'Reativar veículo' : 'Desativar veículo'}
      icon={Power}
      confirmLabel={isReactivating ? 'Reativar' : 'Desativar'}
      tone={isReactivating ? 'primary' : 'danger'}
      submission={toggle.submission}
      onCancel={toggle.cancel}
    >
      {isReactivating
        ? `O veículo ${plate} volta a poder ser usado em rotas.`
        : `O veículo ${plate} deixa de aparecer para novas rotas. O histórico é mantido.`}
    </ConfirmDialog>
  );
}
