import type { ReactElement } from 'react';
import { BRAND_NAME } from './brand';
import { BrandMark } from './brand-mark';

export const BRAND_TAGLINE = 'Gestão de frota e logística';

// Marca em destaque (logo grande, nome e slogan, centralizados), para telas de entrada.
export function BrandLockup(): ReactElement {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <BrandMark className="size-20 text-primary drop-shadow-xl drop-shadow-primary/25" />
      <div className="flex flex-col gap-1">
        <p className="text-[28px] leading-tight font-semibold tracking-[-0.8px] text-foreground">
          {BRAND_NAME}
        </p>
        <p className="text-sm tracking-wide text-muted">{BRAND_TAGLINE}</p>
      </div>
    </div>
  );
}
