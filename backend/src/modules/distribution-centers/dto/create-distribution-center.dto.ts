import {
  DcAddressField,
  DcCityField,
  DcNameField,
  LatitudeField,
  LongitudeField,
  UfField,
} from './distribution-center-fields.js';

export class CreateDistributionCenterDto {
  @DcNameField()
  name: string;

  @DcAddressField()
  address: string;

  @DcCityField()
  city: string;

  @UfField()
  state: string;

  @LatitudeField()
  latitude: number;

  @LongitudeField()
  longitude: number;
}
