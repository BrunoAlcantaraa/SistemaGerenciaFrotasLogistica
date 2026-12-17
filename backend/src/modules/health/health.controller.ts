import { Controller, Get } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator.js';

export type HealthStatus = { status: 'ok' };

/** Verificação simples de que a API está de pé (usada pelo front e pelo Docker). */
@Controller('health')
export class HealthController {
  @Public()
  @Get()
  check(): HealthStatus {
    return { status: 'ok' };
  }
}
