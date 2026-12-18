'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState, type BaseSyntheticEvent } from 'react';
import {
  useFieldArray,
  useForm,
  type UseFieldArrayReturn,
  type UseFormReturn,
} from 'react-hook-form';
import { getBusinessToday } from '@/lib/business-time';
import { toErrorMessage } from '@/lib/error-message';
import { useSingleFlightSubmit } from '@/lib/use-single-flight-submit';
import { toast } from '@/stores/toast-store';
import { routeFormSchema, type RouteFormValues } from '../schemas/route-form-schema';
import type { Route } from '../schemas/route-schema';
import { createRoute, updateRoute } from '../services/routes-service';
import { newRouteFormValues, routeToFormValues, toRoutePayload } from '../utils/route-form-values';

export type UseRouteFormResult = {
  form: UseFormReturn<RouteFormValues>;
  deliveries: UseFieldArrayReturn<RouteFormValues, 'deliveries'>;
  saveError: string | undefined;
  submit: (event?: BaseSyntheticEvent) => Promise<void>;
};

/** Cria (sem `editing`) ou altera uma rota planejada; ao salvar, abre o detalhe da rota. */
export function useRouteForm(editing: Route | undefined): UseRouteFormResult {
  const router = useRouter();
  const [saveError, setSaveError] = useState<string | undefined>(undefined);
  const form = useForm<RouteFormValues>({
    resolver: zodResolver(routeFormSchema),
    defaultValues:
      editing === undefined ? newRouteFormValues(getBusinessToday()) : routeToFormValues(editing),
  });
  const deliveries = useFieldArray({ control: form.control, name: 'deliveries' });

  const save = async (values: RouteFormValues): Promise<void> => {
    setSaveError(undefined);
    try {
      const payload = toRoutePayload(values);
      const route =
        editing === undefined ? await createRoute(payload) : await updateRoute(editing.id, payload);
      toast.success(
        editing === undefined ? `Rota ${route.code} criada` : `Rota ${route.code} atualizada`,
      );
      router.push(`/rotas/${route.id}`);
    } catch (cause: unknown) {
      setSaveError(toErrorMessage(cause, 'Não foi possível salvar a rota. Tente novamente.'));
    }
  };

  return { form, deliveries, saveError, submit: useSingleFlightSubmit(form, save) };
}
