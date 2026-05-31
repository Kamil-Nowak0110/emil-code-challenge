import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { FunnelService } from './funnel.service';
import { FunnelConfig } from './entities/funnel-config.entity';
import { FunnelVersion } from './entities/funnel-version.entity';
import { DEFAULT_FUNNEL_CONFIG } from './funnel.types';

describe('FunnelService', () => {
  let service: FunnelService;

  const configRepo = {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn((data) => data),
    save: jest.fn((entity) => Promise.resolve({ id: 'fc-1', ...entity })),
    createQueryBuilder: jest.fn(),
  };

  const versionRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn((data) => data),
    save: jest.fn((entity) => Promise.resolve(entity)),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FunnelService,
        { provide: getRepositoryToken(FunnelConfig), useValue: configRepo },
        { provide: getRepositoryToken(FunnelVersion), useValue: versionRepo },
      ],
    }).compile();

    service = module.get(FunnelService);
  });

  describe('update', () => {
    it('increments version and stores history when config changes', async () => {
      const existing: Partial<FunnelConfig> = {
        id: 'fc-1',
        slug: 'default',
        name: 'Default',
        version: 2,
        config: DEFAULT_FUNNEL_CONFIG,
        isActive: true,
        abVariant: 'A',
      };
      configRepo.findOne.mockResolvedValue(existing);
      configRepo.save.mockImplementation((e) => Promise.resolve(e));

      const updatedConfig = {
        ...DEFAULT_FUNNEL_CONFIG,
        submitLabel: 'Send claim',
      };

      const result = await service.update('fc-1', {
        config: updatedConfig,
        changelog: 'Updated button label',
      });

      expect(result.version).toBe(3);
      expect(versionRepo.save).toHaveBeenCalled();
      expect(result.config.submitLabel).toBe('Send claim');
    });
  });

  describe('rollback', () => {
    it('throws when target version does not exist', async () => {
      configRepo.findOne.mockResolvedValue({
        id: 'fc-1',
        version: 3,
        config: DEFAULT_FUNNEL_CONFIG,
      });
      versionRepo.findOne.mockResolvedValue(null);

      await expect(service.rollback('fc-1', 99)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
