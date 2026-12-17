import { Truck } from 'lucide-react';
import type { ReactElement } from 'react';

export const BRAND_NAME = 'Alcantara Transportes';

// Logo + nome do sistema, usado na barra lateral, no login e nas telas de status.
export function Brand(): ReactElement {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex size-7 items-center justify-center rounded-lg bg-primary">
        <Truck aria-hidden="true" className="size-4 text-primary-foreground" />
      </span>
      <span className="text-[18px] font-semibold tracking-[-0.4px] text-foreground">
        {BRAND_NAME}
      </span>
    </div>
  );
}
