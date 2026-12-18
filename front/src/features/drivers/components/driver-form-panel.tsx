import type { ReactElement } from 'react';
import { FormPanel } from '@/components/ui/form-panel';
import type { EntityFormResult } from '@/lib/use-entity-form';
import type { DriverFormValues } from '../schemas/driver-form-schema';
import type { Driver } from '../schemas/driver-schema';
import { DriverFormFields } from './driver-form-fields';

type DriverFormPanelProps = {
  form: EntityFormResult<DriverFormValues, Driver>;
};

// Painel lateral de cadastrar ou editar motorista (só é montado com o formulário aberto).
export function DriverFormPanel({ form }: DriverFormPanelProps): ReactElement {
  const isEditing = form.editing !== undefined;
  return (
    <FormPanel
      title={form.editing === undefined ? 'Novo motorista' : `Editar ${form.editing.name}`}
      submitLabel={isEditing ? 'Salvar' : 'Cadastrar'}
      isSaving={form.isSaving}
      saveError={form.saveError}
      onClose={form.close}
      onSubmit={form.submit}
    >
      <DriverFormFields form={form.form} isEditing={isEditing} />
    </FormPanel>
  );
}
