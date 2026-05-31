import 'reflect-metadata';
import { AppDataSource } from './data-source';
import { Claim } from '../claims/entities/claim.entity';
import { FunnelConfig } from '../funnel/entities/funnel-config.entity';
import { FunnelVersion } from '../funnel/entities/funnel-version.entity';
import { DEFAULT_FUNNEL_CONFIG } from '../funnel/funnel.types';
import { ClaimStatus } from '../claims/claim-status.enum';

async function seed() {
  console.log('Connecting to database…');
  await AppDataSource.initialize();

  const claimRepo = AppDataSource.getRepository(Claim);
  const funnelRepo = AppDataSource.getRepository(FunnelConfig);
  const versionRepo = AppDataSource.getRepository(FunnelVersion);

  console.log('Clearing existing data…');
  await AppDataSource.query(
    'TRUNCATE TABLE funnel_versions, claims, funnel_configs RESTART IDENTITY CASCADE',
  );

  console.log('Seeding default funnel configuration…');
  const funnel = funnelRepo.create({
    slug: 'default',
    name: 'Default Claim Funnel',
    isActive: true,
    abVariant: 'A',
    version: 1,
    config: { ...DEFAULT_FUNNEL_CONFIG },
  });
  await funnelRepo.save(funnel);

  await versionRepo.save(
    versionRepo.create({
      funnelConfigId: funnel.id,
      version: 1,
      config: { ...DEFAULT_FUNNEL_CONFIG },
      changelog: 'Initial default funnel configuration (seed)',
    }),
  );

  console.log('Seeding sample claims for demo-user-123…');
  const sampleClaims = [
    {
      userId: 'demo-user-123',
      policyNumber: 'POL-2024-1042',
      incidentDate: '2024-05-12',
      description: 'Kitchen water damage from burst pipe under sink.',
      status: ClaimStatus.OPEN,
      claimType: 'property_damage',
      contactEmail: 'customer@example.com',
      contactPhone: '+491701234567',
      metadata: { estimatedDamage: 4500 },
    },
    {
      userId: 'demo-user-123',
      policyNumber: 'POL-2023-0891',
      incidentDate: '2024-04-02',
      description: 'Bicycle stolen from secured basement storage.',
      status: ClaimStatus.IN_REVIEW,
      claimType: 'theft',
      contactEmail: 'customer@example.com',
      contactPhone: null,
      metadata: {},
    },
  ];

  for (const data of sampleClaims) {
    await claimRepo.save(claimRepo.create(data));
  }

  console.log('Done.');
  console.log(`  Funnel: ${funnel.slug} (v${funnel.version}) · theme ${DEFAULT_FUNNEL_CONFIG.theme?.primaryColor}`);
  console.log(`  Claims: ${sampleClaims.length} for demo-user-123`);

  await AppDataSource.destroy();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
