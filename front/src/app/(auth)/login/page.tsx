import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { AuthShell, LoginForm } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Entrar',
};

export default function LoginPage(): ReactElement {
  return (
    <AuthShell>
      <LoginForm />
    </AuthShell>
  );
}
