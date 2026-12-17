import { z } from 'zod';
import { latitudeField, longitudeField } from '@/lib/coordinates';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DATE_TIME_LOCAL_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
export const MAX_DELIVERIES = 50;

const required = (message: string): z.ZodString => z.string().trim().min(1, message);

export const deliveryFormSchema = z.object({
  recipient: required('Informe o destinatário.').max(120, 'Nome muito longo.'),
  address: required('Informe o endereço.').max(200, 'Endereço muito longo.'),
  latitude: latitudeField,
  longitude: longitudeField,
  // <input type="datetime-local">: horário do navegador, convertido para ISO no envio.
  dueAt: z.string().regex(DATE_TIME_LOCAL_PATTERN, 'Informe o prazo.'),
});

export const routeFormSchema = z.object({
  originId: required('Escolha o centro de origem.'),
  vehicleId: required('Escolha o veículo.'),
  driverId: required('Escolha o motorista.'),
  plannedOn: z.string().regex(DATE_PATTERN, 'Informe a data.'),
  deliveries: z
    .array(deliveryFormSchema)
    .min(1, 'Adicione ao menos uma entrega.')
    .max(MAX_DELIVERIES, `No máximo ${MAX_DELIVERIES} entregas.`),
});

export type DeliveryFormValues = z.infer<typeof deliveryFormSchema>;
export type RouteFormValues = z.infer<typeof routeFormSchema>;

export function emptyDelivery(plannedOn: string): DeliveryFormValues {
  return { recipient: '', address: '', latitude: '', longitude: '', dueAt: `${plannedOn}T18:00` };
}
