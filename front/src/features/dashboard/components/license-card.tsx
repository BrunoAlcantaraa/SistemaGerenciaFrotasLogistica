import { IdCard } from 'lucide-react';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { ExpiryBadge } from '@/components/ui/expiry-badge';
import type { Driver } from '@/features/drivers';

type LicenseCardProps = {
  driver: Driver;
};

// A CNH do próprio motorista: vencida, ela impede que ele seja escalado em rotas.
export function LicenseCard({ driver }: LicenseCardProps): ReactElement {
  return (
    <Card className="flex flex-wrap items-start gap-x-4 gap-y-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15">
        <IdCard aria-hidden="true" className="size-5 text-primary" />
      </span>
      <div className="flex min-w-48 flex-1 flex-col gap-1">
        <span className="text-xs font-medium text-muted">Minha CNH</span>
        <span className="text-sm font-semibold text-foreground">
          Categoria {driver.licenseCategory} · nº {driver.licenseNumber}
        </span>
        {driver.licenseStatus === 'valid' ? null : (
          <span className="text-xs text-muted">Procure o gestor para atualizar a habilitação.</span>
        )}
      </div>
      <ExpiryBadge expiresOn={driver.licenseExpiresOn} />
    </Card>
  );
}
