import { redirect } from 'next/navigation';

// Não há página pública: a raiz leva ao login, que redireciona quem já está logado.
export default function Home(): never {
  redirect('/login');
}
