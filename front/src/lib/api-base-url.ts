// Num módulo à parte para quem só precisa do endereço não importar o cliente HTTP (e a sessão).
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3333/api';
