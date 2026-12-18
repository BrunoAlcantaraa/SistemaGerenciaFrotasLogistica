import { DOCUMENT_TYPE_LABEL } from '@/features/documents';
import { formatDate } from '@/lib/format';
import type { Alert, AlertKind } from '../schemas/alert-schema';

const KIND_LABEL: Record<Exclude<AlertKind, 'document'>, string> = {
  license: 'CNH',
  insurance: 'Seguro',
  licensing: 'Licenciamento',
  revision_date: 'Revisão',
  revision_km: 'Revisão por quilometragem',
};

const kmFormatter = new Intl.NumberFormat('pt-BR');

/** "Seguro", "CNH", "Documento: Apólice de seguro"… */
export function alertTitle(alert: Alert): string {
  if (alert.kind !== 'document') return KIND_LABEL[alert.kind];
  const type = alert.documentType === null ? 'anexo' : DOCUMENT_TYPE_LABEL[alert.documentType];
  return `Documento: ${type}`;
}

/** "Venceu em 13/12/2026", "Vence em 07/01/2027" ou, na revisão por km, os dois quilômetros. */
export function alertDetail(alert: Alert): string {
  if (alert.dueKm !== null) {
    const due = `${kmFormatter.format(alert.dueKm)} km`;
    const current = `${kmFormatter.format(alert.currentKm ?? 0)} km`;
    return alert.severity === 'expired'
      ? `Passou dos ${due} (hodômetro em ${current})`
      : `Revisão aos ${due} (hodômetro em ${current})`;
  }
  if (alert.dueOn === null) return '';
  const date = formatDate(alert.dueOn);
  return alert.severity === 'expired' ? `Venceu em ${date}` : `Vence em ${date}`;
}
