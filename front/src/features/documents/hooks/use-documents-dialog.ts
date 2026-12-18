'use client';

import { useState } from 'react';
import { useHasRole } from '@/lib/use-current-role';
import type { DocumentOwner } from '../schemas/document-schema';

// Espelha os papéis de leitura do DocumentsController.
const READER_ROLES = ['admin', 'fleet_manager', 'operator'] as const;

export type UseDocumentsDialogResult = {
  owner: DocumentOwner | undefined;
  canView: boolean;
  open: (owner: DocumentOwner) => void;
  close: () => void;
};

// Estado do diálogo de documentos nas telas de veículos e motoristas.
export function useDocumentsDialog(): UseDocumentsDialogResult {
  const [owner, setOwner] = useState<DocumentOwner | undefined>(undefined);
  const canView = useHasRole(READER_ROLES);
  return { owner, canView, open: setOwner, close: () => setOwner(undefined) };
}
