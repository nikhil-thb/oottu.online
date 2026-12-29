import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import appConfig from './config/app.config';
import { DatabaseModule } from './database/prisma.service';
import { AuthModule } from './auth/auth.module';
import { UsersController } from './users/users.controller';
import { CategoriesController } from './categories/categories.controller';
import { LocationsController } from './locations/locations.controller';
import { ListingsController } from './listings/listings.controller';
import { ListingsService } from './listings/listings.service';
import { ReportsController } from './reports/reports.controller';
import { AdminController } from './admin/admin.controller';
import { UploadsController } from './uploads/uploads.controller';
import { HealthController } from './health/health.controller';
import { ScheduledJobsService } from './jobs/scheduled-jobs.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env', '../.env.local', '../.env'],
      load: [appConfig],
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        {
          ttl: (config.get<number>('app.throttleTtlSeconds') || 60) * 1000,
          limit: config.get<number>('app.throttleLimit') || 120,
        },
      ],
    }),
    ScheduleModule.forRoot(),
    DatabaseModule,
    AuthModule,
  ],
  controllers: [
    HealthController,
    UsersController,
    CategoriesController,
    LocationsController,
    ListingsController,
    ReportsController,
    UploadsController,
    AdminController,
  ],
  providers: [
    ListingsService,
    ScheduledJobsService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
