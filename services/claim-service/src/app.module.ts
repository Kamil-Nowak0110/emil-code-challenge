import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClaimsModule } from './claims/claims.module';
import { FunnelModule } from './funnel/funnel.module';
import { CommonModule } from './common/common.module';
import { HealthController } from './health.controller';
import { Claim } from './claims/entities/claim.entity';
import { FunnelConfig } from './funnel/entities/funnel-config.entity';
import { FunnelVersion } from './funnel/entities/funnel-version.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    CommonModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        url: config.get<string>(
          'DATABASE_URL',
          'postgresql://emil:emil_secret@localhost:5432/emil_claims',
        ),
        entities: [Claim, FunnelConfig, FunnelVersion],
        synchronize:
          config.get('DB_SYNCHRONIZE', 'true') === 'true' &&
          config.get('NODE_ENV') !== 'production',
        logging: config.get('NODE_ENV') === 'development',
      }),
    }),
    ClaimsModule,
    FunnelModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
