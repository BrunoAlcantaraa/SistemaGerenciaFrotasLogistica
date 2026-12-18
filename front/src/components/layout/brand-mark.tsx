import type { ReactElement } from 'react';

type BrandMarkProps = {
  className?: string | undefined;
};

/**
 * Logo da Alcantara Transportes: o "A" é uma estrada em perspectiva, e a barra do A é a traseira
 * de um caminhão seguindo viagem. Pinta com `currentColor` (a cor vem da classe de texto).
 * O mesmo desenho está em `app/icon.svg` (ícone da aba).
 */
export function BrandMark({ className }: BrandMarkProps): ReactElement {
  return (
    <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M29 5h6l26 54H51L32 17 13 59H3z" />
      <path d="M31.5 21.5h1l.2 4h-1.4zM31.2 28.5h1.6l.3 5h-2.2z" />
      <path
        fillRule="evenodd"
        d="M26.2 36h11.6a1.6 1.6 0 0 1 1.6 1.6v8.9H24.6v-8.9a1.6 1.6 0 0 1 1.6-1.6zm5.4 1.4h.8v7.8h-.8z"
      />
      <path d="M23.8 47.3h16.4v1.8H23.8zM24.6 49.1h3.8v3.3h-3.8zm11 0h3.8v3.3h-3.8z" />
    </svg>
  );
}
