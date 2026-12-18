import {
  BadRequestException,
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  PayloadTooLargeException,
} from '@nestjs/common';
import { catchError, Observable, throwError } from 'rxjs';
import { MAX_DOCUMENT_BYTES } from './dto/document-constraints.js';

const BYTES_PER_MB = 1024 * 1024;
export const FILE_TOO_LARGE_MESSAGE = `O arquivo deve ter no máximo ${MAX_DOCUMENT_BYTES / BYTES_PER_MB} MB`;
export const INVALID_UPLOAD_MESSAGE = 'Envie um único arquivo no campo "file"';

// O multer guarda o erro original (com `code`, ex.: LIMIT_FILE_SIZE) em `cause`; os erros do
// ValidationPipe e do service, que também passam por aqui, não têm.
function isMulterError(error: BadRequestException): boolean {
  const cause: unknown = error.cause;
  return typeof cause === 'object' && cause !== null && 'code' in cause;
}

function translate(error: unknown): unknown {
  if (error instanceof PayloadTooLargeException) {
    return new PayloadTooLargeException(FILE_TOO_LARGE_MESSAGE);
  }
  if (error instanceof BadRequestException && isMulterError(error)) {
    return new BadRequestException(INVALID_UPLOAD_MESSAGE);
  }
  return error;
}

/**
 * Traduz para o português os erros do `FileInterceptor` (que vêm em inglês). Precisa vir antes
 * dele em `@UseInterceptors`, para envolvê-lo.
 */
@Injectable()
export class UploadErrorsInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(catchError((error: unknown) => throwError(() => translate(error))));
  }
}
