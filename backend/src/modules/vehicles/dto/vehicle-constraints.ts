/** Placa antiga (ABC1234) ou Mercosul (ABC1D23), guardada sem hífen e em maiúsculas. */
export const PLATE_PATTERN = /^[A-Z]{3}\d[A-Z0-9]\d{2}$/;
export const PLATE_LENGTH = 7;
export const BRAND_MAX_LENGTH = 60;
export const MODEL_MAX_LENGTH = 80;
export const YEAR_MIN = 1980;
export const YEAR_MAX = 2100;
export const CAPACITY_MAX_KG = 100_000;
export const ODOMETER_MAX_KM = 5_000_000;
