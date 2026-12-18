'use client';

import { Fuel } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FormDialog } from '@/components/ui/form-dialog';
import { FormInput } from '@/components/ui/form-input';
import { useEntityForm } from '@/lib/use-entity-form';
import {
  REFUELING_FORM_DEFAULTS,
  refuelingFormSchema,
  type Refueling,
  type RefuelingFormValues,
} from '../schemas/refueling-schema';
import { createRefueling } from '../services/refuelings-service';
import { toRefuelingPayload } from '../utils/refueling-values';

// RF7: o motorista registra o abastecimento durante a rota em andamento.
export function RefuelingCard(): ReactElement {
  const entry = useEntityForm<RefuelingFormValues, Refueling>({
    schema: refuelingFormSchema,
    defaults: REFUELING_FORM_DEFAULTS,
    toValues: () => REFUELING_FORM_DEFAULTS,
    save: (values) => createRefueling(toRefuelingPayload(values)),
    messages: {
      created: 'Abastecimento registrado',
      updated: 'Abastecimento registrado',
      fallback: 'Não foi possível registrar o abastecimento.',
    },
    onSaved: () => undefined,
  });
  const { register } = entry.form;
  const errors = entry.form.formState.errors;
  return (
    <Card className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
      <div className="flex flex-1 flex-col gap-1">
        <span className="font-semibold text-foreground">Abastecimento</span>
        <span className="text-sm text-muted">Registre litros, valor e hodômetro ao abastecer.</span>
      </div>
      <Button variant="secondary" onClick={entry.openCreate}>
        <Fuel aria-hidden="true" className="size-4" />
        Registrar abastecimento
      </Button>
      <FormDialog
        isOpen={entry.isOpen}
        title="Registrar abastecimento"
        icon={Fuel}
        submitLabel="Registrar"
        isSaving={entry.isSaving}
        saveError={entry.saveError}
        onClose={entry.close}
        onSubmit={entry.submit}
      >
        <div className="grid grid-cols-2 gap-4">
          <FormInput
            label="Litros"
            inputMode="decimal"
            placeholder="150,5"
            error={errors.liters?.message}
            registration={register('liters')}
          />
          <FormInput
            label="Valor total (R$)"
            inputMode="decimal"
            placeholder="903,50"
            error={errors.total?.message}
            registration={register('total')}
          />
        </div>
        <FormInput
          label="Hodômetro (km)"
          inputMode="numeric"
          error={errors.odometerKm?.message}
          registration={register('odometerKm')}
        />
        <FormInput
          label="Posto"
          placeholder="Posto Trevo - Toledo"
          error={errors.station?.message}
          registration={register('station')}
        />
      </FormDialog>
    </Card>
  );
}
