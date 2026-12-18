import type { DocumentType } from '../../documents/document-type.js';

export type AlertKind =
  'license' | 'insurance' | 'licensing' | 'revision_date' | 'revision_km' | 'document';

export type AlertSeverity = 'expired' | 'expiring';

export type AlertTarget = { type: 'vehicle' | 'driver'; id: string; label: string };

/** Alerta calculado na consulta (não fica gravado); o front monta o texto a partir de `kind`. */
export type AlertResponseDto = {
  /** Estável entre consultas: `<kind>:<id do veículo, motorista ou documento>`. */
  id: string;
  kind: AlertKind;
  severity: AlertSeverity;
  target: AlertTarget;
  /** Vencimento `YYYY-MM-DD`; `null` na revisão por quilometragem. */
  dueOn: string | null;
  /** Só na revisão por quilometragem: km da revisão e hodômetro atual. */
  dueKm: number | null;
  currentKm: number | null;
  /** Só nos alertas de documento anexado. */
  documentType: DocumentType | null;
};
