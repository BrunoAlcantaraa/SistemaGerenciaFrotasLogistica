import { Wrench } from 'lucide-react';
import type { ReactElement } from 'react';
import { Field } from '@/components/ui/field';
import { FormDialog } from '@/components/ui/form-dialog';
import { FormInput } from '@/components/ui/form-input';
import { FormSelect } from '@/components/ui/form-select';
import { Textarea } from '@/components/ui/textarea';
import type { Vehicle } from '@/features/vehicles';
import type { EntityFormResult } from '@/lib/use-entity-form';
import type { MaintenanceFormValues } from '../schemas/maintenance-form-schema';
import { MAINTENANCE_TYPES, type Maintenance } from '../schemas/maintenance-schema';
import { MAINTENANCE_TYPE_LABEL } from '../utils/maintenance-labels';

type MaintenanceFormDialogProps = {
  entry: EntityFormResult<MaintenanceFormValues, Maintenance>;
  vehicles: readonly Vehicle[];
};

// RF8: agendamento de manutenção preventiva ou corretiva.
export function MaintenanceFormDialog({
  entry,
  vehicles,
}: MaintenanceFormDialogProps): ReactElement {
  const { register } = entry.form;
  const errors = entry.form.formState.errors;
  return (
    <FormDialog
      isOpen={entry.isOpen}
      title="Agendar manutenção"
      icon={Wrench}
      submitLabel="Agendar"
      isSaving={entry.isSaving}
      saveError={entry.saveError}
      onClose={entry.close}
      onSubmit={entry.submit}
    >
      <FormSelect
        label="Veículo"
        error={errors.vehicleId?.message}
        registration={register('vehicleId')}
      >
        <option value="">Escolha o veículo</option>
        {vehicles.map((vehicle) => (
          <option key={vehicle.id} value={vehicle.id}>
            {vehicle.plate} · {vehicle.brand} {vehicle.model}
          </option>
        ))}
      </FormSelect>
      <div className="grid grid-cols-2 gap-4">
        <FormSelect label="Tipo" error={errors.type?.message} registration={register('type')}>
          {MAINTENANCE_TYPES.map((type) => (
            <option key={type} value={type}>
              {MAINTENANCE_TYPE_LABEL[type]}
            </option>
          ))}
        </FormSelect>
        <FormInput
          label="Data prevista"
          type="date"
          error={errors.scheduledOn?.message}
          registration={register('scheduledOn')}
        />
      </div>
      <Field label="Descrição" error={errors.description?.message}>
        {(controlProps) => (
          <Textarea {...controlProps} maxLength={500} {...register('description')} />
        )}
      </Field>
    </FormDialog>
  );
}
