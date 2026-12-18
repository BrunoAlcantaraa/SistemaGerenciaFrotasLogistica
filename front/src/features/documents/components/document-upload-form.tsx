import { CircleAlert, Upload } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { FormInput } from '@/components/ui/form-input';
import { FormSelect } from '@/components/ui/form-select';
import { Input } from '@/components/ui/input';
import type { DocumentUploadForm as UploadForm } from '../hooks/use-document-upload';
import { ACCEPTED_DOCUMENT_EXTENSIONS } from '../schemas/document-form-schema';
import { DOCUMENT_TYPE_LABEL } from '../utils/document-labels';

type DocumentUploadFormProps = {
  upload: UploadForm;
};

const FILE_INPUT_CLASSES =
  'h-auto py-2.5 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-surface-2 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-foreground';

// RF13: anexo de PDF, JPG ou PNG de até 5 MB, com validade opcional (para os alertas).
export function DocumentUploadForm({ upload }: DocumentUploadFormProps): ReactElement {
  const { register, formState } = upload.form;
  const { errors } = formState;
  return (
    <form noValidate onSubmit={upload.submit} className="flex flex-col gap-4">
      <h3 className="text-sm font-semibold text-foreground">Anexar documento</h3>
      <div className="grid grid-cols-2 gap-4">
        <FormSelect label="Tipo" error={errors.type?.message} registration={register('type')}>
          {upload.types.map((type) => (
            <option key={type} value={type}>
              {DOCUMENT_TYPE_LABEL[type]}
            </option>
          ))}
        </FormSelect>
        <FormInput
          label="Validade (opcional)"
          type="date"
          error={errors.expiresOn?.message}
          registration={register('expiresOn')}
        />
      </div>
      <Field label="Arquivo (PDF, JPG ou PNG, até 5 MB)" error={errors.file?.message}>
        {(controlProps) => (
          <Input
            {...controlProps}
            key={upload.resetKey}
            type="file"
            accept={ACCEPTED_DOCUMENT_EXTENSIONS}
            className={FILE_INPUT_CLASSES}
            onChange={(event) => upload.selectFile(event.target.files?.item(0) ?? null)}
          />
        )}
      </Field>
      {upload.saveError === undefined ? null : (
        <p role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
          <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
          {upload.saveError}
        </p>
      )}
      <Button type="submit" isLoading={upload.isSaving}>
        <Upload aria-hidden="true" className="size-4" />
        Anexar
      </Button>
    </form>
  );
}
