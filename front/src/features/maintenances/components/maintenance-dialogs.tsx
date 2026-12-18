import { ClipboardPlus, Flag, Play } from 'lucide-react';
import type { ReactElement } from 'react';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FormDialog } from '@/components/ui/form-dialog';
import { FormInput } from '@/components/ui/form-input';
import type { UseMaintenanceDetailResult } from '../hooks/use-maintenance-detail';

// Diálogos do detalhe: iniciar, concluir e registrar serviço (cada um mostra o erro da API).
export function MaintenanceDialogs({
  detail,
}: {
  detail: UseMaintenanceDetailResult;
}): ReactElement {
  const { start, finish, service } = detail;
  const { register } = service.form;
  const errors = service.form.formState.errors;
  return (
    <>
      <ConfirmDialog
        isOpen={start.isOpen}
        title="Iniciar manutenção"
        icon={Play}
        confirmLabel="Iniciar"
        tone="primary"
        submission={start.submission}
        onCancel={start.cancel}
      >
        O veículo {start.target?.vehicle.plate} fica em manutenção e não pode ser escalado em rotas
        até a conclusão.
      </ConfirmDialog>
      <ConfirmDialog
        isOpen={finish.isOpen}
        title="Concluir manutenção"
        icon={Flag}
        confirmLabel="Concluir"
        tone="primary"
        submission={finish.submission}
        onCancel={finish.cancel}
      >
        O veículo {finish.target?.vehicle.plate} volta a ficar disponível para rotas.
      </ConfirmDialog>
      <FormDialog
        isOpen={service.isOpen}
        title="Registrar serviço"
        icon={ClipboardPlus}
        submitLabel="Registrar"
        isSaving={service.isSaving}
        saveError={service.saveError}
        onClose={service.close}
        onSubmit={service.submit}
      >
        <FormInput
          label="Serviço executado"
          maxLength={300}
          placeholder="Troca das pastilhas dianteiras"
          error={errors.description?.message}
          registration={register('description')}
        />
        <FormInput
          label="Custo (R$)"
          inputMode="decimal"
          placeholder="350,00"
          error={errors.cost?.message}
          registration={register('cost')}
        />
      </FormDialog>
    </>
  );
}
