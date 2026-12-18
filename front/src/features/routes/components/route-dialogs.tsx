import { Check, Flag, Play } from 'lucide-react';
import type { ReactElement } from 'react';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { ReasonDialog } from '@/components/ui/reason-dialog';
import type { UseRouteDetailResult } from '../hooks/use-route-detail';

// Todos os diálogos do detalhe da rota; cada um mostra o erro da API quando a ação é recusada.
export function RouteDialogs({ detail }: { detail: UseRouteDetailResult }): ReactElement {
  const { start, finish, cancelRoute, completeDelivery, cancelDelivery } = detail;
  return (
    <>
      <ConfirmDialog
        isOpen={start.isOpen}
        title="Iniciar rota"
        icon={Play}
        confirmLabel="Iniciar"
        tone="primary"
        submission={start.submission}
        onCancel={start.cancel}
      >
        A rota {start.target?.code} passa a ficar em andamento e as entregas podem ser concluídas.
      </ConfirmDialog>
      <ConfirmDialog
        isOpen={finish.isOpen}
        title="Encerrar rota"
        icon={Flag}
        confirmLabel="Encerrar"
        tone="primary"
        submission={finish.submission}
        onCancel={finish.cancel}
      >
        Encerre a rota {finish.target?.code} depois de concluir ou cancelar todas as entregas.
      </ConfirmDialog>
      <ReasonDialog
        isOpen={cancelRoute.isOpen}
        title="Cancelar rota"
        confirmLabel="Cancelar rota"
        submission={cancelRoute.submission}
        onCancel={cancelRoute.cancel}
        reason={cancelRoute.reason}
        onReasonChange={cancelRoute.setReason}
      >
        As entregas pendentes da rota {cancelRoute.target?.code} também serão canceladas.
      </ReasonDialog>
      <ConfirmDialog
        isOpen={completeDelivery.isOpen}
        title="Concluir entrega"
        icon={Check}
        confirmLabel="Concluir"
        tone="primary"
        submission={completeDelivery.submission}
        onCancel={completeDelivery.cancel}
      >
        Confirmar a entrega para {completeDelivery.target?.recipient}?
      </ConfirmDialog>
      <ReasonDialog
        isOpen={cancelDelivery.isOpen}
        title="Cancelar entrega"
        confirmLabel="Cancelar entrega"
        submission={cancelDelivery.submission}
        onCancel={cancelDelivery.cancel}
        reason={cancelDelivery.reason}
        onReasonChange={cancelDelivery.setReason}
      >
        A entrega para {cancelDelivery.target?.recipient} não será feita.
      </ReasonDialog>
    </>
  );
}
