'use client';

import { FileText, FolderOpen, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { AsyncContent } from '@/components/ui/async-content';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Dialog } from '@/components/ui/dialog';
import { useDocuments } from '../hooks/use-documents';
import type { DocumentOwner } from '../schemas/document-schema';
import { DocumentRow } from './document-row';
import { DocumentUploadForm } from './document-upload-form';

type DocumentsDialogBodyProps = {
  owner: DocumentOwner;
  onClose: () => void;
};

// A confirmação de exclusão fica fora do diálogo principal (irmã, não filha): assim o Esc e o
// Tab de um não passam pelo outro.
export function DocumentsDialogBody({ owner, onClose }: DocumentsDialogBodyProps): ReactElement {
  const { documents, error, reload, canManage, fileUrlOf, upload, removal } = useDocuments(owner);
  return (
    <>
      <Dialog open onClose={onClose} title={`Documentos · ${owner.name}`} icon={FolderOpen}>
        <AsyncContent
          data={documents}
          error={error}
          onRetry={reload}
          errorMessage="Não foi possível carregar os documentos."
          empty={{
            icon: FileText,
            title: 'Nenhum documento',
            description: canManage ? 'Anexe o primeiro arquivo abaixo.' : 'Nada foi anexado ainda.',
          }}
        >
          {(items) => (
            <ul className="flex flex-col gap-2">
              {items.map((document) => (
                <DocumentRow
                  key={document.id}
                  document={document}
                  fileUrl={fileUrlOf(document.id)}
                  canDelete={canManage}
                  onDelete={() => removal.request(document)}
                />
              ))}
            </ul>
          )}
        </AsyncContent>
        {canManage ? <DocumentUploadForm upload={upload} /> : null}
      </Dialog>
      <ConfirmDialog
        isOpen={removal.isOpen}
        title="Excluir documento"
        icon={Trash2}
        confirmLabel="Excluir"
        submission={removal.submission}
        onCancel={removal.cancel}
      >
        {`O arquivo ${removal.target?.fileName ?? ''} será apagado. Não é possível desfazer.`}
      </ConfirmDialog>
    </>
  );
}
