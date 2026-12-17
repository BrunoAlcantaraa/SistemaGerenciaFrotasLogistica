import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { FormInput } from '@/components/ui/form-input';
import { IconButton } from '@/components/ui/icon-button';
import type { RouteFormValues } from '../schemas/route-form-schema';

type DeliveryFieldsProps = {
  form: UseFormReturn<RouteFormValues>;
  index: number;
  count: number;
  onMove: (from: number, to: number) => void;
  onRemove: (index: number) => void;
};

// Uma parada da rota; a posição na lista é a ordem de visita.
export function DeliveryFields({
  form,
  index,
  count,
  onMove,
  onRemove,
}: DeliveryFieldsProps): ReactElement {
  const { register } = form;
  const errors = form.formState.errors.deliveries?.[index];
  const field = (name: 'recipient' | 'address' | 'latitude' | 'longitude' | 'dueAt') =>
    register(`deliveries.${index}.${name}`);
  const position = index + 1;
  return (
    <fieldset className="flex flex-col gap-4 rounded-xl border border-border bg-section p-4">
      <legend className="sr-only">Entrega {position}</legend>
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-foreground">{position}ª entrega</span>
        <div className="flex gap-1">
          <IconButton
            label={`Subir a entrega ${position}`}
            icon={ArrowUp}
            disabled={index === 0}
            onClick={() => onMove(index, index - 1)}
          />
          <IconButton
            label={`Descer a entrega ${position}`}
            icon={ArrowDown}
            disabled={index === count - 1}
            onClick={() => onMove(index, index + 1)}
          />
          <IconButton
            label={`Remover a entrega ${position}`}
            icon={Trash2}
            tone="danger"
            disabled={count === 1}
            onClick={() => onRemove(index)}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormInput
          label="Destinatário"
          error={errors?.recipient?.message}
          registration={field('recipient')}
        />
        <FormInput
          label="Prazo"
          type="datetime-local"
          error={errors?.dueAt?.message}
          registration={field('dueAt')}
        />
      </div>
      <FormInput
        label="Endereço"
        error={errors?.address?.message}
        registration={field('address')}
      />
      <div className="grid grid-cols-2 gap-4">
        <FormInput
          label="Latitude"
          inputMode="decimal"
          placeholder="-24,9555"
          error={errors?.latitude?.message}
          registration={field('latitude')}
        />
        <FormInput
          label="Longitude"
          inputMode="decimal"
          placeholder="-53,4552"
          error={errors?.longitude?.message}
          registration={field('longitude')}
        />
      </div>
    </fieldset>
  );
}
