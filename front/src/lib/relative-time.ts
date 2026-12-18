const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;

/** "agora", "há 15 s", "há 3 min", "há 2 h" — para a última posição recebida. */
export function formatElapsed(iso: string, now: number): string {
  const elapsed = Math.max(0, now - new Date(iso).getTime());
  if (elapsed < 5 * SECOND) return 'agora';
  if (elapsed < MINUTE) return `há ${Math.floor(elapsed / SECOND)} s`;
  if (elapsed < HOUR) return `há ${Math.floor(elapsed / MINUTE)} min`;
  return `há ${Math.floor(elapsed / HOUR)} h`;
}

/** Sem posição há mais de 2 min: o mapa avisa que o sinal pode ter caído. */
export function isStale(iso: string, now: number): boolean {
  return now - new Date(iso).getTime() > 2 * MINUTE;
}
