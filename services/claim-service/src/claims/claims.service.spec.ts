import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ClaimsService } from './claims.service';
import { Claim } from './entities/claim.entity';
import { ClaimStatus } from './claim-status.enum';

const mockClaim: Claim = {
  id: 'claim-uuid',
  userId: 'user-123',
  policyNumber: 'POL-001',
  incidentDate: '2024-06-15',
  description: 'Test damage',
  status: ClaimStatus.OPEN,
  claimType: 'property_damage',
  contactEmail: 'test@example.com',
  contactPhone: null,
  metadata: {},
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('ClaimsService', () => {
  let service: ClaimsService;

  const claimRepo = {
    create: jest.fn((dto) => ({ ...mockClaim, ...dto })),
    save: jest.fn((entity) => Promise.resolve(entity)),
    findOne: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClaimsService,
        { provide: getRepositoryToken(Claim), useValue: claimRepo },
      ],
    }).compile();

    service = module.get(ClaimsService);
  });

  describe('transition', () => {
    it('allows open → in_review', async () => {
      claimRepo.findOne.mockResolvedValue({ ...mockClaim, status: ClaimStatus.OPEN });

      const result = await service.transition(mockClaim.id, ClaimStatus.IN_REVIEW);

      expect(result.status).toBe(ClaimStatus.IN_REVIEW);
      expect(claimRepo.save).toHaveBeenCalled();
    });

    it('rejects open → closed', async () => {
      claimRepo.findOne.mockResolvedValue({ ...mockClaim, status: ClaimStatus.OPEN });

      await expect(
        service.transition(mockClaim.id, ClaimStatus.CLOSED),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('rejects closed → in_review', async () => {
      claimRepo.findOne.mockResolvedValue({ ...mockClaim, status: ClaimStatus.CLOSED });

      await expect(
        service.transition(mockClaim.id, ClaimStatus.IN_REVIEW),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('findOne', () => {
    it('throws when claim missing', async () => {
      claimRepo.findOne.mockResolvedValue(null);

      await expect(service.findOne('missing')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
