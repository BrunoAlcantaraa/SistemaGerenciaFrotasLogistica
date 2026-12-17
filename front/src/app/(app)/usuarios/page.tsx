import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { UsersScreen } from '@/features/users';

export const metadata: Metadata = { title: 'Usuários' };

export default function UsuariosPage(): ReactElement {
  return <UsersScreen />;
}
