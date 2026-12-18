import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { IdParam } from '../../common/decorators/id-param.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import { DocumentsService } from './documents.service.js';
import { CreateDocumentDto } from './dto/create-document.dto.js';
import { MAX_DOCUMENT_BYTES, MAX_UPLOAD_FIELDS } from './dto/document-constraints.js';
import { DocumentResponseDto } from './dto/document-response.dto.js';
import { QueryDocumentsDto } from './dto/query-documents.dto.js';
import { contentDisposition } from './file-name.js';
import { UploadErrorsInterceptor } from './upload-errors.interceptor.js';

const MANAGERS = [UserRole.Admin, UserRole.FleetManager];
const READERS = [...MANAGERS, UserRole.Operator];

// Memória (padrão do multer sem `dest`) → banco. `defParamCharset` mantém acentos no nome.
const UPLOAD_OPTIONS = {
  limits: { fileSize: MAX_DOCUMENT_BYTES, files: 1, fields: MAX_UPLOAD_FIELDS },
  defParamCharset: 'utf8',
};

@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Get()
  @Roles(READERS)
  async findAll(@Query() query: QueryDocumentsDto): Promise<DocumentResponseDto[]> {
    const documents = await this.documentsService.findAll(query);
    return documents.map((document) => new DocumentResponseDto(document));
  }

  /** O arquivo em si, sem envelope; `nosniff` impede o navegador de adivinhar outro tipo. */
  @Get(':id/file')
  @Roles(READERS)
  @Header('X-Content-Type-Options', 'nosniff')
  async download(@IdParam() id: string): Promise<StreamableFile> {
    const file = await this.documentsService.findFile(id);
    return new StreamableFile(file.content, {
      type: file.mimeType,
      length: file.sizeBytes,
      disposition: contentDisposition(file.fileName),
    });
  }

  /** Multipart: `file` + `type`, `vehicleId` ou `driverId` e `expiresOn` (opcional). */
  @Post()
  @Roles(MANAGERS)
  @UseInterceptors(UploadErrorsInterceptor, FileInterceptor('file', UPLOAD_OPTIONS))
  async create(
    @UploadedFile() file: unknown,
    @Body() dto: CreateDocumentDto,
    @CurrentUser() user: AuthUser,
  ): Promise<DocumentResponseDto> {
    return new DocumentResponseDto(await this.documentsService.create(dto, file, user));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(MANAGERS)
  async remove(@IdParam() id: string): Promise<void> {
    await this.documentsService.remove(id);
  }
}
