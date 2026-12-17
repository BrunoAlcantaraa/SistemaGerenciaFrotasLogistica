import type { ReactElement, ReactNode } from 'react';
import { Brand } from '@/components/layout/brand';

type AuthShellProps = {
  children: ReactNode;
};

// Fundo da tela de login: cartão centralizado sobre um degradê das cores do tema.
export function AuthShell({ children }: AuthShellProps): ReactElement {
  return (
    <main className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-12">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-radial-[at_20%_10%] from-primary/15 via-background via-55% to-background"
      />
      <section className="flex w-full max-w-[440px] flex-col gap-[22px] rounded-2xl border border-border-strong bg-surface/95 p-6 shadow-2xl backdrop-blur-xl md:p-10">
        <Brand />
        {children}
      </section>
      <p className="mt-6 text-sm text-muted">Gestão de frota e logística</p>
    </main>
  );
}
