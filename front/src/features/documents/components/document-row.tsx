import { FileImage, FileText, Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { ExpiryBadge } from '@/components/ui/expiry-badge';
import { IconButton } from '@/components/ui/icon-button';
import { formatDate } from '@/lib/format';
import type { FleetDocument } from '../schemas/document-schema';
import { DOCUMENT_TYPE_LABEL, formatFileSize } from '../utils/document-labels';

type DocumentRowProps = {
  document: FleetDocument;
  fileUrl: string;
  canDelete: boolean;
  onDelete: () => void;
};

// Tipo, link do arquivo (abre numa aba), tamanho, quem enviou e a validade.
export function DocumentRow({
  document,
  fileUrl,
  canDelete,
  onDelete,
}: DocumentRowProps): ReactElement {
  const Icon = document.mimeType === 'application/pdf' ? FileText : FileImage;
  return (
    <li className="flex items-start gap-3 rounded-xl border border-border bg-surface-2 p-3">
      <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-sm font-semibold text-foreground">
          {DOCUMENT_TYPE_LABEL[document.type]}
        </span>
        <a
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="truncate text-sm text-primary hover:underline"
        >
          {document.fileName}
        </a>
        <span className="text-xs text-muted">
          {formatFileSize(document.sizeBytes)} · {document.uploadedByName} ·{' '}
          {formatDate(document.createdAt)}
        </span>
        {document.expiresOn === null ? null : <ExpiryBadge expiresOn={document.expiresOn} />}
      </div>
      {canDelete ? (
        <IconButton
          label={`Excluir ${document.fileName}`}
          icon={Trash2}
          tone="danger"
          onClick={onDelete}
        />
      ) : null}
    </li>
  );
}
