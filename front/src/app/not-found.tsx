import { Map as MapIcon } from 'lucide-react';
import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { Brand } from '@/components/layout/brand';
import { StatusActions } from '@/components/layout/status-actions';
import { StatusScreen } from '@/components/ui/status-screen';

export const metadata: Metadata = {
  title: 'Página não encontrada',
};

export default function NotFound(): ReactElement {
  return (
    <div className="flex flex-1 flex-col">
      <header className="px-10 py-6">
        <Brand />
      </header>
      <main className="flex flex-1 flex-col pb-20">
        <StatusScreen
          code="404"
          icon={MapIcon}
          title="Página não encontrada"
          description="O endereço pode ter mudado ou a página foi removida. Confira o link ou volte para o início."
          actions={<StatusActions />}
        />
      </main>
    </div>
  );
}
