import { detectDocumentType } from './file-signature.js';

describe('detectDocumentType', () => {
  it('reconhece PDF, PNG e JPEG pelo início do conteúdo', () => {
    expect(detectDocumentType(Buffer.from('%PDF-1.7\n...'))).toBe('application/pdf');
    expect(
      detectDocumentType(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00])),
    ).toBe('image/png');
    expect(detectDocumentType(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00]))).toBe('image/jpeg');
  });

  it('recusa outro formato, mesmo com nome ou tipo de PDF', () => {
    expect(detectDocumentType(Buffer.from('<html><script>alert(1)</script>'))).toBeNull();
    expect(detectDocumentType(Buffer.from('%PD'))).toBeNull();
    expect(detectDocumentType(Buffer.alloc(0))).toBeNull();
  });
});
