'use client';

import { CircleAlert, Plus } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { LinkButton } from '@/components/ui/link-button';
import type { RouteOptions } from '../hooks/use-route-options';
import { useRouteForm } from '../hooks/use-route-form';
import { emptyDelivery, MAX_DELIVERIES } from '../schemas/route-form-schema';
import type { Route } from '../schemas/route-schema';
import { DeliveryFields } from './delivery-fields';
import { RouteAssignmentFields } from './route-assignment-fields';

type RouteFormProps = {
  options: RouteOptions;
  editing: Route | undefined;
};

export function RouteForm({ options, editing }: RouteFormProps): ReactElement {
  const { form, deliveries, saveError, submit } = useRouteForm(editing);
  const listError =
    form.formState.errors.deliveries?.root?.message ?? form.formState.errors.deliveries?.message;
  const count = deliveries.fields.length;

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-6">
      <Card className="flex flex-col gap-4 p-6">
        <h2 className="text-base font-semibold text-foreground">Dados da rota</h2>
        <RouteAssignmentFields form={form} options={options} />
      </Card>
      <Card className="flex flex-col gap-4 p-6">
        <h2 className="text-base font-semibold text-foreground">Entregas ({count})</h2>
        {deliveries.fields.map((field, index) => (
          <DeliveryFields
            key={field.id}
            form={form}
            index={index}
            count={count}
            onMove={deliveries.move}
            onRemove={deliveries.remove}
          />
        ))}
        {listError === undefined ? null : (
          <p role="alert" className="text-[13px] text-danger">
            {listError}
          </p>
        )}
        <Button
          variant="secondary"
          disabled={count >= MAX_DELIVERIES}
          onClick={() => deliveries.append(emptyDelivery(form.getValues('plannedOn')))}
        >
          <Plus aria-hidden="true" className="size-4" />
          Adicionar entrega
        </Button>
      </Card>
      {saveError === undefined ? null : (
        <p role="alert" className="flex items-center gap-1.5 text-sm text-danger">
          <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
          {saveError}
        </p>
      )}
      <div className="flex justify-end gap-3">
        <LinkButton
          href={editing === undefined ? '/rotas' : `/rotas/${editing.id}`}
          variant="secondary"
        >
          Cancelar
        </LinkButton>
        <Button type="submit" isLoading={form.formState.isSubmitting}>
          {editing === undefined ? 'Criar rota' : 'Salvar alterações'}
        </Button>
      </div>
    </form>
  );
}
