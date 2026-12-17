import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, IsUUID, Matches, MaxLength, MinLength } from 'class-validator';
import { composeDecorators, trimString } from '../../../common/validation/compose-decorators.js';
import {
  ISO_DATE_PATTERN,
  ISO_DATE_TIME_WITH_OFFSET_PATTERN,
} from '../../../common/validation/iso-date.js';
import { CANCEL_REASON_MAX_LENGTH, CANCEL_REASON_MIN_LENGTH } from './route-constraints.js';

export const TextField = (label: string, max: number): PropertyDecorator =>
  composeDecorators(
    Transform(trimString),
    IsString({ message: `${label} deve ser um texto` }),
    IsNotEmpty({ message: `${label} é obrigatório` }),
    MaxLength(max, { message: `${label} deve ter no máximo ${max} caracteres` }),
  );

export const ReferenceField = (label: string): PropertyDecorator =>
  IsUUID('all', { message: `Escolha ${label}` });

export const PlannedOnField = (): PropertyDecorator =>
  Matches(ISO_DATE_PATTERN, { message: 'A data da rota deve estar no formato AAAA-MM-DD' });

export const DueAtField = (): PropertyDecorator =>
  Matches(ISO_DATE_TIME_WITH_OFFSET_PATTERN, {
    message: 'O prazo da entrega deve ter data, hora e fuso (ISO 8601)',
  });

export const CancelReasonField = (): PropertyDecorator =>
  composeDecorators(
    Transform(trimString),
    IsString({ message: 'O motivo deve ser um texto' }),
    MinLength(CANCEL_REASON_MIN_LENGTH, { message: 'Informe o motivo do cancelamento' }),
    MaxLength(CANCEL_REASON_MAX_LENGTH, {
      message: `O motivo deve ter no máximo ${CANCEL_REASON_MAX_LENGTH} caracteres`,
    }),
  );
