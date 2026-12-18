'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type BaseSyntheticEvent } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { toErrorMessage } from '@/lib/error-message';
import { useSingleFlightSubmit } from '@/lib/use-single-flight-submit';
import { toast } from '@/stores/toast-store';
import { documentFormSchema, type DocumentFormValues } from '../schemas/document-form-schema';
import type { DocumentOwner, DocumentType } from '../schemas/document-schema';
import { uploadDocument } from '../services/documents-service';
import { DOCUMENT_TYPES_BY_OWNER } from '../utils/document-labels';

const UPLOAD_FALLBACK = 'Não foi possível anexar o documento. Tente novamente.';

export type DocumentUploadForm = {
  form: UseFormReturn<DocumentFormValues>;
  types: readonly DocumentType[];
  saveError: string | undefined;
  isSaving: boolean;
  // Muda a cada envio bem-sucedido: remonta o campo de arquivo (que o RHF não controla) vazio.
  resetKey: number;
  selectFile: (file: File | null) => void;
  submit: (event?: BaseSyntheticEvent) => Promise<void>;
};

// RF13: formulário de anexo do diálogo de documentos (gestor e admin).
export function useDocumentUpload(
  owner: DocumentOwner,
  onUploaded: () => void,
): DocumentUploadForm {
  const types = DOCUMENT_TYPES_BY_OWNER[owner.kind];
  const defaults: DocumentFormValues = { type: types[0] ?? 'other', expiresOn: '', file: null };
  const form = useForm<DocumentFormValues>({
    resolver: zodResolver(documentFormSchema),
    defaultValues: defaults,
  });
  const [saveError, setSaveError] = useState<string | undefined>(undefined);
  const [resetKey, setResetKey] = useState(0);

  const save = async ({ type, expiresOn, file }: DocumentFormValues): Promise<void> => {
    if (file === null) return;
    setSaveError(undefined);
    try {
      await uploadDocument(owner, { type, expiresOn, file });
      toast.success('Documento anexado');
      form.reset(defaults);
      setResetKey((current) => current + 1);
      onUploaded();
    } catch (cause: unknown) {
      setSaveError(toErrorMessage(cause, UPLOAD_FALLBACK));
    }
  };

  return {
    form,
    types,
    saveError,
    isSaving: form.formState.isSubmitting,
    resetKey,
    selectFile: (file) => form.setValue('file', file, { shouldValidate: true }),
    submit: useSingleFlightSubmit(form, save),
  };
}
