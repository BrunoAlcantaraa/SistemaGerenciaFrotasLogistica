import { expiryStatusOf } from '../../common/dates/expiry-status.js';
import type { FleetDocument } from '../documents/entities/fleet-document.entity.js';
import type { Driver } from '../drivers/entities/driver.entity.js';
import type { Vehicle } from '../vehicles/entities/vehicle.entity.js';
import type { AlertKind, AlertResponseDto, AlertTarget } from './dto/alert-response.dto.js';

/** Quantos km antes da revisão por quilometragem o alerta "a vencer" aparece. */
export const REVISION_KM_WARNING = 1_000;

const NO_EXTRAS = { dueKm: null, currentKm: null, documentType: null } as const;

function isAlert(alert: AlertResponseDto | null): alert is AlertResponseDto {
  return alert !== null;
}

function dateAlert(
  kind: AlertKind,
  target: AlertTarget,
  dueOn: string | null,
  today: string,
): AlertResponseDto | null {
  if (dueOn === null) return null;
  const status = expiryStatusOf(dueOn, today);
  if (status === 'valid') return null;
  return { id: `${kind}:${target.id}`, kind, severity: status, target, dueOn, ...NO_EXTRAS };
}

function revisionKmAlert(vehicle: Vehicle, target: AlertTarget): AlertResponseDto | null {
  const dueKm = vehicle.nextRevisionKm;
  if (dueKm === null || vehicle.odometerKm < dueKm - REVISION_KM_WARNING) return null;
  return {
    id: `revision_km:${vehicle.id}`,
    kind: 'revision_km',
    severity: vehicle.odometerKm >= dueKm ? 'expired' : 'expiring',
    target,
    dueOn: null,
    dueKm,
    currentKm: vehicle.odometerKm,
    documentType: null,
  };
}

/** Seguro, licenciamento e revisão (por data e por km) do veículo. */
export function vehicleAlerts(vehicle: Vehicle, today: string): AlertResponseDto[] {
  const target: AlertTarget = { type: 'vehicle', id: vehicle.id, label: vehicle.plate };
  return [
    dateAlert('insurance', target, vehicle.insuranceExpiresOn, today),
    dateAlert('licensing', target, vehicle.licensingExpiresOn, today),
    dateAlert('revision_date', target, vehicle.nextRevisionOn, today),
    revisionKmAlert(vehicle, target),
  ].filter(isAlert);
}

/** CNH do motorista (espera `driver.user` carregado, para o nome). */
export function driverAlerts(driver: Driver, today: string): AlertResponseDto[] {
  const target: AlertTarget = { type: 'driver', id: driver.id, label: driver.user.name };
  return [dateAlert('license', target, driver.licenseExpiresOn, today)].filter(isAlert);
}

function documentTarget(document: FleetDocument): AlertTarget | null {
  if (document.vehicle !== null) {
    return { type: 'vehicle', id: document.vehicle.id, label: document.vehicle.plate };
  }
  if (document.driver !== null) {
    return { type: 'driver', id: document.driver.id, label: document.driver.user.name };
  }
  return null;
}

/** Documento anexado com validade (espera o dono carregado: veículo, ou motorista com usuário). */
export function documentAlerts(document: FleetDocument, today: string): AlertResponseDto[] {
  const target = documentTarget(document);
  if (target === null) return [];
  const alert = dateAlert('document', target, document.expiresOn, today);
  if (alert === null) return [];
  return [{ ...alert, id: `document:${document.id}`, documentType: document.type }];
}

/** Vencidos primeiro; depois pelo vencimento mais próximo (os de km ao fim) e pelo nome do alvo. */
export function compareAlerts(a: AlertResponseDto, b: AlertResponseDto): number {
  if (a.severity !== b.severity) return a.severity === 'expired' ? -1 : 1;
  if (a.dueOn !== b.dueOn) {
    if (a.dueOn === null) return 1;
    if (b.dueOn === null) return -1;
    return a.dueOn < b.dueOn ? -1 : 1;
  }
  return a.target.label.localeCompare(b.target.label, 'pt-BR');
}
