import type { ReactElement } from 'react';
import { BrandMark } from './brand-mark';

const BRAND_FIRST_WORD = 'Alcantara';
const BRAND_SECOND_WORD = 'Transportes';

export const BRAND_NAME = `${BRAND_FIRST_WORD} ${BRAND_SECOND_WORD}`;

// Selo + nome em duas linhas, usado na barra lateral e no cabeçalho das telas de status.
export function Brand(): ReactElement {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-primary">
        <BrandMark className="size-7 text-primary-foreground" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[17px] font-semibold tracking-[-0.3px] text-foreground">
          {BRAND_FIRST_WORD}
        </span>
        <span className="mt-1 text-[10.5px] font-semibold tracking-[0.22em] text-primary uppercase">
          {BRAND_SECOND_WORD}
        </span>
      </span>
    </div>
  );
}
