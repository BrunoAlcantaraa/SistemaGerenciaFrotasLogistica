import type { ReactElement, ReactNode } from 'react';
import { BrandLockup } from '@/components/layout/brand-lockup';

type AuthShellProps = {
  children: ReactNode;
};

// Fundo da tela de login: a marca em destaque e, abaixo, o cartão, sobre um degradê do tema.
export function AuthShell({ children }: AuthShellProps): ReactElement {
  return (
    <main className="relative isolate flex min-h-screen flex-col items-center justify-center gap-8 overflow-hidden bg-background px-4 py-12">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-radial-[at_50%_0%] from-primary/15 via-background via-60% to-background"
      />
      <BrandLockup />
      <section className="flex w-full max-w-[440px] flex-col gap-[22px] rounded-2xl border border-border-strong bg-surface/95 p-6 shadow-2xl backdrop-blur-xl md:p-10">
        {children}
      </section>
    </main>
  );
}
