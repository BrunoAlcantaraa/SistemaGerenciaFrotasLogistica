import { FolderOpen } from 'lucide-react';
import type { ReactElement } from 'react';
import { IconButton } from '@/components/ui/icon-button';

type DocumentsButtonProps = {
  // Placa ou nome do motorista, para o rótulo do leitor de tela.
  name: string;
  onClick: () => void;
};

export function DocumentsButton({ name, onClick }: DocumentsButtonProps): ReactElement {
  return <IconButton label={`Documentos de ${name}`} icon={FolderOpen} onClick={onClick} />;
}
