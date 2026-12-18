import { describe, expect, it } from 'vitest';
import { documentFormSchema } from '../schemas/document-form-schema';
import { toDocumentFormData } from './document-form-data';
import { formatFileSize } from './document-labels';

const pdf = new File(['%PDF-1.4'], 'crlv.pdf', { type: 'application/pdf' });

describe('formatFileSize', () => {
  it('usa B, KB e MB com vírgula', () => {
    expect(formatFileSize(600)).toBe('600 B');
    expect(formatFileSize(12_595)).toBe('12,3 KB');
    expect(formatFileSize(1_572_864)).toBe('1,5 MB');
  });
});

describe('toDocumentFormData', () => {
  it('manda o dono certo e omite a validade vazia', () => {
    const body = toDocumentFormData(
      { kind: 'driver', id: 'd1', name: 'Ana' },
      { type: 'cnh', expiresOn: '', file: pdf },
    );
    expect(body.get('driverId')).toBe('d1');
    expect(body.has('vehicleId')).toBe(false);
    expect(body.has('expiresOn')).toBe(false);
    expect(body.get('file')).toBeInstanceOf(File);
  });

  it('inclui a validade quando informada', () => {
    const body = toDocumentFormData(
      { kind: 'vehicle', id: 'v1', name: 'ABC1D23' },
      { type: 'crlv', expiresOn: '2027-01-01', file: pdf },
    );
    expect(body.get('vehicleId')).toBe('v1');
    expect(body.get('expiresOn')).toBe('2027-01-01');
  });
});

describe('documentFormSchema', () => {
  it('exige arquivo de formato aceito e até 5 MB', () => {
    const base = { type: 'crlv', expiresOn: '' };
    expect(documentFormSchema.safeParse({ ...base, file: pdf }).success).toBe(true);
    expect(documentFormSchema.safeParse({ ...base, file: null }).success).toBe(false);
    const text = new File(['oi'], 'nota.txt', { type: 'text/plain' });
    expect(documentFormSchema.safeParse({ ...base, file: text }).success).toBe(false);
    const big = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'grande.pdf', {
      type: 'application/pdf',
    });
    expect(documentFormSchema.safeParse({ ...base, file: big }).success).toBe(false);
  });
});
