'use client';

import type { ReactElement } from 'react';
import type { DocumentOwner } from '../schemas/document-schema';
import { DocumentsDialogBody } from './documents-dialog-body';

type DocumentsDialogProps = {
  owner: DocumentOwner | undefined;
  onClose: () => void;
};

// A `key` recria o conteúdo (lista e formulário) ao trocar de veículo ou motorista.
export function DocumentsDialog({ owner, onClose }: DocumentsDialogProps): ReactElement | null {
  if (owner === undefined) return null;
  return <DocumentsDialogBody key={`${owner.kind}:${owner.id}`} owner={owner} onClose={onClose} />;
}
