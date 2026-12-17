import { Plus } from 'lucide-react';
import type { ReactElement, ReactNode, Ref } from 'react';
import { Button } from './button';
import { PageHeader } from './page-header';

type ManagementLayoutProps = {
  title: string;
  subtitle: string;
  // Sem `createLabel` (papel só de leitura), o botão de criar não aparece.
  createLabel?: string | undefined;
  onCreate?: (() => void) | undefined;
  createButtonRef?: Ref<HTMLButtonElement> | undefined;
  filters?: ReactNode | undefined;
  // Painel de formulário aberto; null quando fechado.
  panel: ReactNode;
  children: ReactNode;
};

// Estrutura das telas de cadastro: cabeçalho, filtros, lista e o painel de formulário ao lado.
export function ManagementLayout({
  title,
  subtitle,
  createLabel,
  onCreate,
  createButtonRef,
  filters,
  panel,
  children,
}: ManagementLayoutProps): ReactElement {
  const hasPanel = panel !== null;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={
          createLabel === undefined || onCreate === undefined ? undefined : (
            <Button ref={createButtonRef} onClick={onCreate} className="whitespace-nowrap">
              <Plus aria-hidden="true" className="size-4" />
              {createLabel}
            </Button>
          )
        }
      />
      {filters}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        {hasPanel ? <div className="lg:order-last">{panel}</div> : null}
        <div className={hasPanel ? '' : 'lg:col-span-2'}>{children}</div>
      </div>
    </div>
  );
}
