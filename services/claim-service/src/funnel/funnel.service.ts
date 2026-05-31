import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FunnelConfig } from './entities/funnel-config.entity';
import { FunnelVersion } from './entities/funnel-version.entity';
import {
  CreateFunnelConfigDto,
  UpdateFunnelConfigDto,
} from './dto/funnel-config.dto';
import { DEFAULT_FUNNEL_CONFIG } from './funnel.types';

@Injectable()
export class FunnelService {
  constructor(
    @InjectRepository(FunnelConfig)
    private readonly configRepo: Repository<FunnelConfig>,
    @InjectRepository(FunnelVersion)
    private readonly versionRepo: Repository<FunnelVersion>,
  ) {}

  async seedDefault(): Promise<void> {
    const existing = await this.configRepo.findOne({
      where: { slug: 'default' },
    });
    if (existing) return;

    const config = this.configRepo.create({
      slug: 'default',
      name: 'Default Claim Funnel',
      isActive: true,
      abVariant: 'A',
      version: 1,
      config: DEFAULT_FUNNEL_CONFIG,
    });
    await this.configRepo.save(config);

    const version = this.versionRepo.create({
      funnelConfigId: config.id,
      version: 1,
      config: DEFAULT_FUNNEL_CONFIG,
      changelog: 'Initial default funnel configuration',
    });
    await this.versionRepo.save(version);
  }

  async findAll(): Promise<FunnelConfig[]> {
    return this.configRepo.find({ order: { updatedAt: 'DESC' } });
  }

  async findBySlug(slug: string, abVariant?: string): Promise<FunnelConfig> {
    const qb = this.configRepo
      .createQueryBuilder('fc')
      .where('fc.slug = :slug', { slug })
      .andWhere('fc.isActive = true');

    if (abVariant) {
      qb.andWhere('(fc.abVariant = :abVariant OR fc.abVariant IS NULL)', {
        abVariant,
      });
    }

    const config = await qb.orderBy('fc.version', 'DESC').getOne();

    if (!config) {
      throw new NotFoundException(`Funnel config '${slug}' not found`);
    }
    return config;
  }

  async findOne(id: string): Promise<FunnelConfig> {
    const config = await this.configRepo.findOne({ where: { id } });
    if (!config) {
      throw new NotFoundException(`Funnel config ${id} not found`);
    }
    return config;
  }

  async create(dto: CreateFunnelConfigDto): Promise<FunnelConfig> {
    const existing = await this.configRepo.findOne({
      where: { slug: dto.slug },
    });
    if (existing) {
      throw new ConflictException(`Funnel with slug '${dto.slug}' already exists`);
    }

    const config = this.configRepo.create({
      slug: dto.slug,
      name: dto.name,
      isActive: true,
      abVariant: dto.abVariant ?? null,
      version: 1,
      config: { ...dto.config, version: 1 },
    });
    const saved = await this.configRepo.save(config);

    await this.versionRepo.save(
      this.versionRepo.create({
        funnelConfigId: saved.id,
        version: 1,
        config: saved.config,
        changelog: 'Initial version',
      }),
    );

    return saved;
  }

  async update(id: string, dto: UpdateFunnelConfigDto): Promise<FunnelConfig> {
    const config = await this.findOne(id);

    if (dto.config) {
      config.version += 1;
      config.config = { ...dto.config, version: config.version };

      await this.versionRepo.save(
        this.versionRepo.create({
          funnelConfigId: config.id,
          version: config.version,
          config: config.config,
          changelog: dto.changelog ?? `Updated to v${config.version}`,
        }),
      );
    }

    if (dto.name !== undefined) config.name = dto.name;
    if (dto.isActive !== undefined) config.isActive = dto.isActive;
    if (dto.abVariant !== undefined) config.abVariant = dto.abVariant;

    return this.configRepo.save(config);
  }

  async getVersionHistory(funnelConfigId: string): Promise<FunnelVersion[]> {
    await this.findOne(funnelConfigId);
    return this.versionRepo.find({
      where: { funnelConfigId },
      order: { version: 'DESC' },
    });
  }

  async rollback(
    funnelConfigId: string,
    targetVersion: number,
  ): Promise<FunnelConfig> {
    const config = await this.findOne(funnelConfigId);
    const versionRecord = await this.versionRepo.findOne({
      where: { funnelConfigId, version: targetVersion },
    });

    if (!versionRecord) {
      throw new NotFoundException(
        `Version ${targetVersion} not found for funnel ${funnelConfigId}`,
      );
    }

    config.version += 1;
    config.config = { ...versionRecord.config, version: config.version };

    await this.versionRepo.save(
      this.versionRepo.create({
        funnelConfigId: config.id,
        version: config.version,
        config: config.config,
        changelog: `Rolled back to v${targetVersion}`,
      }),
    );

    return this.configRepo.save(config);
  }
}
