export const USER_NAME_MAX_LENGTH = 120;
export const USER_EMAIL_MAX_LENGTH = 254;
export const USER_PASSWORD_MIN_LENGTH = 8;
// O bcrypt ignora o que passar de 72 bytes, e acentos e emoji ocupam mais de 1 byte cada.
export const USER_PASSWORD_MAX_BYTES = 72;
/** Telefone guardado só com dígitos: DDD + número fixo (8 dígitos) ou celular (9). */
export const USER_PHONE_PATTERN = /^\d{10,11}$/;
export const USER_PHONE_MAX_LENGTH = 11;
