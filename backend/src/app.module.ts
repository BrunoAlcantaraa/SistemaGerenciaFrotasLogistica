import { MiddlewareConsumer, Module, NestModule, ValidationPipe } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ROOT_ENV_FILE } from './common/config/root-env-file.js';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js';
import { ResponseEnvelopeInterceptor } from './common/interceptors/response-envelope.interceptor.js';
import { RequestLoggerMiddleware } from './common/middleware/request-logger.middleware.js';
import { MIGRATIONS_GLOB } from './database/database-paths.js';
import { AlertsModule } from './modules/alerts/alerts.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { DocumentsModule } from './modules/documents/documents.module.js';
import { DistributionCentersModule } from './modules/distribution-centers/distribution-centers.module.js';
import { ReportsModule } from './modules/reports/reports.module.js';
import { RoutesModule } from './modules/routes/routes.module.js';
import { MaintenancesModule } from './modules/maintenances/maintenances.module.js';
import { RefuelingsModule } from './modules/refuelings/refuelings.module.js';
import { TrackingModule } from './modules/tracking/tracking.module.js';
import { DriversModule } from './modules/drivers/drivers.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { VehiclesModule } from './modules/vehicles/vehicles.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ROOT_ENV_FILE }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        // Produção aplica as migrations ao subir; dev e e2e sincronizam o schema pelas entidades
        // e nem carregam as migrations (no Vitest elas seriam importadas como `.ts` pelo Node).
        const isProduction = config.get('NODE_ENV') === 'production';
        return {
          type: 'postgres',
          url: config.getOrThrow<string>('DATABASE_URL'),
          autoLoadEntities: true,
          synchronize: !isProduction,
          migrations: isProduction ? [MIGRATIONS_GLOB] : [],
          migrationsRun: isProduction,
        };
      },
    }),
    HealthModule,
    UsersModule,
    AuthModule,
    DriversModule,
    VehiclesModule,
    DistributionCentersModule,
    RoutesModule,
    TrackingModule,
    RefuelingsModule,
    MaintenancesModule,
    DocumentsModule,
    AlertsModule,
    ReportsModule,
  ],
  providers: [
    // Registrados via DI (e não em main.ts) para valerem também nos testes e2e.
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_INTERCEPTOR, useClass: ResponseEnvelopeInterceptor },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestLoggerMiddleware).forRoutes('{*path}');
  }
}
