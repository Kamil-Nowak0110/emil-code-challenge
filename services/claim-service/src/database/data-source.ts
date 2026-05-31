import { DataSource } from 'typeorm';
import { Claim } from '../claims/entities/claim.entity';
import { FunnelConfig } from '../funnel/entities/funnel-config.entity';
import { FunnelVersion } from '../funnel/entities/funnel-version.entity';

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL || 'postgresql://emil:emil_secret@localhost:5432/emil_claims',
  entities: [Claim, FunnelConfig, FunnelVersion],
  migrations: [],
  synchronize: true,
});
