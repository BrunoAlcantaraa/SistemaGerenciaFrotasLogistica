import { addDays } from '../../common/dates/add-days.js';
import { DocumentType } from '../../modules/documents/document-type.js';
import { FleetDocument } from '../../modules/documents/entities/fleet-document.entity.js';
import type { DocumentMimeType } from '../../modules/documents/file-signature.js';
import type { Driver } from '../../modules/drivers/entities/driver.entity.js';
import type { User } from '../../modules/users/entities/user.entity.js';
import type { Vehicle } from '../../modules/vehicles/entities/vehicle.entity.js';
import { pick, type SeedScope } from './seed-context.js';

type DocumentOwners = {
  vehicles: readonly Vehicle[];
  drivers: readonly Driver[];
  staff: readonly User[];
};

// PNG 1×1, o menor arquivo válido do formato (imagem de exemplo da CNH).
const SAMPLE_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
);

/**
 * PDF de uma página com uma linha de texto, com a tabela `xref` calculada (os leitores abrem sem
 * reclamar). Só ASCII: a fonte padrão do PDF não tem acentos sem configurar codificação.
 */
function samplePdf(text: string): Buffer {
  const stream = `BT /F1 16 Tf 72 720 Td (${text}) Tj ET`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R ' +
      '/Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let body = '%PDF-1.4\n';
  const offsets = objects.map((object, index) => {
    const offset = body.length;
    body += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });
  const xrefAt = body.length;
  const entries = offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`);
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${entries.join('')}`;
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`;
  return Buffer.from(body, 'latin1');
}

type SampleFile = { fileName: string; mimeType: DocumentMimeType; content: Buffer };

function pdfFile(fileName: string, text: string): SampleFile {
  return { fileName, mimeType: 'application/pdf', content: samplePdf(text) };
}

/** CRLV em dia, apólice a vencer, CNH digitalizada e um exame vencido (para os alertas). */
export async function seedDocuments(
  { manager, today }: SeedScope,
  { vehicles, drivers, staff }: DocumentOwners,
): Promise<void> {
  const uploadedById = pick(staff, 1).id;
  const [carreta, truck] = [pick(vehicles, 0), pick(vehicles, 1)];
  const [ana, pedro] = [pick(drivers, 1), pick(drivers, 2)];
  const documents = [
    {
      vehicleId: carreta.id,
      type: DocumentType.Crlv,
      expiresOn: addDays(today, 200),
      ...pdfFile(`crlv-${carreta.plate}.pdf`, `CRLV de exemplo - ${carreta.plate}`),
    },
    {
      vehicleId: truck.id,
      type: DocumentType.InsurancePolicy,
      expiresOn: addDays(today, 12),
      ...pdfFile(`apolice-${truck.plate}.pdf`, `Apolice de seguro de exemplo - ${truck.plate}`),
    },
    {
      driverId: ana.id,
      type: DocumentType.DriverLicense,
      expiresOn: ana.licenseExpiresOn,
      fileName: 'cnh-ana-ribeiro.png',
      mimeType: 'image/png' as const,
      content: SAMPLE_PNG,
    },
    {
      driverId: pedro.id,
      type: DocumentType.Other,
      expiresOn: addDays(today, -5),
      ...pdfFile('exame-toxicologico-pedro-lima.pdf', 'Exame toxicologico de exemplo'),
    },
  ];
  await manager.save(
    documents.map((document) =>
      manager.create(FleetDocument, {
        ...document,
        sizeBytes: document.content.length,
        uploadedById,
      }),
    ),
  );
}
