'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState, type BaseSyntheticEvent } from 'react';
import { useForm, type DefaultValues, type FieldValues, type UseFormReturn } from 'react-hook-form';
import type { z } from 'zod';
import { toErrorMessage } from '@/lib/error-message';
import { toast } from '@/stores/toast-store';

export type EntityFormConfig<TValues extends FieldValues, TEntity> = {
  schema: z.ZodType<TValues, TValues>;
  defaults: DefaultValues<TValues>;
  toValues: (entity: TEntity) => DefaultValues<TValues>;
  // Cria (editing undefined) ou atualiza; o erro da API vira mensagem no painel.
  save: (values: TValues, editing: TEntity | undefined) => Promise<unknown>;
  messages: { created: string; updated: string; fallback: string };
  onSaved: () => void;
};

export type EntityFormResult<TValues extends FieldValues, TEntity> = {
  form: UseFormReturn<TValues, unknown, TValues>;
  isOpen: boolean;
  editing: TEntity | undefined;
  isSaving: boolean;
  saveError: string | undefined;
  openCreate: () => void;
  openEdit: (entity: TEntity) => void;
  close: () => void;
  submit: (event?: BaseSyntheticEvent) => Promise<void>;
};

// Painel de criar/editar das telas de cadastro: abre, valida com Zod, envia uma vez só e fecha.
export function useEntityForm<TValues extends FieldValues, TEntity>(
  config: EntityFormConfig<TValues, TEntity>,
): EntityFormResult<TValues, TEntity> {
  const form = useForm<TValues, unknown, TValues>({
    resolver: zodResolver(config.schema),
    defaultValues: config.defaults,
  });
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState<TEntity | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | undefined>(undefined);
  // Trava síncrona: um segundo envio antes do render não cria/edita duas vezes.
  const isInFlight = useRef(false);

  const open = (entity: TEntity | undefined): void => {
    form.reset(entity === undefined ? config.defaults : config.toValues(entity));
    setEditing(entity);
    setSaveError(undefined);
    setIsOpen(true);
  };

  // Durante o envio o painel não fecha: a resposta chegaria em um formulário já descartado.
  const close = (): void => {
    if (!isInFlight.current) setIsOpen(false);
  };

  const save = async (values: TValues): Promise<void> => {
    setIsSaving(true);
    setSaveError(undefined);
    try {
      await config.save(values, editing);
      toast.success(editing === undefined ? config.messages.created : config.messages.updated);
      setIsOpen(false);
      config.onSaved();
    } catch (cause: unknown) {
      setSaveError(toErrorMessage(cause, config.messages.fallback));
    } finally {
      setIsSaving(false);
    }
  };

  const submit = (event?: BaseSyntheticEvent): Promise<void> => {
    event?.preventDefault();
    if (isInFlight.current) return Promise.resolve();
    isInFlight.current = true;
    return form
      .handleSubmit(save)()
      .finally(() => {
        isInFlight.current = false;
      });
  };

  return {
    form,
    isOpen,
    editing,
    isSaving,
    saveError,
    openCreate: () => open(undefined),
    openEdit: open,
    close,
    submit,
  };
}
