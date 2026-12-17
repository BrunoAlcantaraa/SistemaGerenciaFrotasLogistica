'use client';

import { CircleAlert, X } from 'lucide-react';
import {
  useId,
  type BaseSyntheticEvent,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Button } from './button';

type FormPanelProps = {
  title: string;
  submitLabel: string;
  isSaving: boolean;
  saveError: string | undefined;
  onClose: () => void;
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>;
  children: ReactNode;
};

// Painel de formulário ao lado da lista (no celular, acima dela). Fecha com Esc.
export function FormPanel({
  title,
  submitLabel,
  isSaving,
  saveError,
  onClose,
  onSubmit,
  children,
}: FormPanelProps): ReactElement {
  const formId = useId();
  const titleId = useId();

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.key === 'Escape') onClose();
  };

  return (
    <section
      aria-labelledby={titleId}
      onKeyDown={handleKeyDown}
      className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-6 lg:sticky lg:top-6"
    >
      <header className="flex items-center justify-between gap-4">
        <h2 id={titleId} className="truncate text-lg font-semibold text-foreground">
          {title}
        </h2>
        <button
          type="button"
          aria-label="Fechar painel"
          disabled={isSaving}
          onClick={onClose}
          className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-surface-2 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </header>

      <form id={formId} noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
        {children}
        {saveError ? (
          <p role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
            <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
            {saveError}
          </p>
        ) : null}
      </form>

      <footer className="flex gap-3">
        <Button variant="secondary" className="flex-1" disabled={isSaving} onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" form={formId} className="flex-1" isLoading={isSaving}>
          {submitLabel}
        </Button>
      </footer>
    </section>
  );
}
