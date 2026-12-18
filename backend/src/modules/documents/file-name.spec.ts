import { FILE_NAME_MAX_LENGTH } from './dto/document-constraints.js';
import { contentDisposition, sanitizeFileName } from './file-name.js';

describe('sanitizeFileName', () => {
  it('mantém acentos e troca barras, aspas e caracteres de controle', () => {
    expect(sanitizeFileName('apólice 2026.pdf')).toBe('apólice 2026.pdf');
    expect(sanitizeFileName('../../etc/"x"\n.pdf')).toBe('.._.._etc__x__.pdf');
  });

  it('usa um nome padrão quando sobra só espaço', () => {
    expect(sanitizeFileName('   ')).toBe('documento');
  });

  it('corta pelo começo, para preservar a extensão', () => {
    const name = sanitizeFileName(`${'a'.repeat(300)}.pdf`);
    expect(name).toHaveLength(FILE_NAME_MAX_LENGTH);
    expect(name.endsWith('.pdf')).toBe(true);
  });
});

describe('contentDisposition', () => {
  it('manda o nome em ASCII e em UTF-8', () => {
    expect(contentDisposition('apólice.pdf')).toBe(
      `inline; filename="ap_lice.pdf"; filename*=UTF-8''ap%C3%B3lice.pdf`,
    );
  });
});
