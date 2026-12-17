import { CancelReasonField } from './route-fields.js';

export class CancelDto {
  @CancelReasonField()
  reason: string;
}
