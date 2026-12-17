import { Transform } from 'class-transformer';
import { IsEnum, Matches } from 'class-validator';
import { LicenseCategory } from '../../../common/types/license-category.js';
import { composeDecorators, digitsOnly } from '../../../common/validation/compose-decorators.js';
import { ISO_DATE_PATTERN } from '../../../common/validation/iso-date.js';
import { LICENSE_NUMBER_PATTERN } from './driver-constraints.js';

export const LicenseNumberField = (): PropertyDecorator =>
  composeDecorators(
    Transform(digitsOnly),
    Matches(LICENSE_NUMBER_PATTERN, { message: 'O número da CNH deve ter 11 dígitos' }),
  );

export const LicenseCategoryField = (): PropertyDecorator =>
  IsEnum(LicenseCategory, {
    message: `A categoria da CNH deve ser: ${Object.values(LicenseCategory).join(', ')}`,
  });

export const LicenseExpiresOnField = (): PropertyDecorator =>
  Matches(ISO_DATE_PATTERN, { message: 'A validade da CNH deve estar no formato AAAA-MM-DD' });
