import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Claim } from './entities/claim.entity';
import { CreateClaimDto } from './dto/create-claim.dto';
import { UpdateClaimDto } from './dto/update-claim.dto';
import { ListClaimsQueryDto } from './dto/list-claims-query.dto';
import {
  ClaimStatus,
  CLAIM_STATUS_TRANSITIONS,
} from './claim-status.enum';

@Injectable()
export class ClaimsService {
  constructor(
    @InjectRepository(Claim)
    private readonly claimRepo: Repository<Claim>,
  ) {}

  async create(dto: CreateClaimDto): Promise<Claim> {
    const claim = this.claimRepo.create({
      ...dto,
      status: ClaimStatus.OPEN,
      metadata: dto.metadata ?? {},
    });
    return this.claimRepo.save(claim);
  }

  async findAll(query: ListClaimsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const qb = this.claimRepo.createQueryBuilder('claim');

    if (query.userId) {
      qb.andWhere('claim.userId = :userId', { userId: query.userId });
    }
    if (query.status) {
      qb.andWhere('claim.status = :status', { status: query.status });
    }

    qb.orderBy('claim.createdAt', 'DESC');
    qb.skip(skip).take(limit);

    const [claims, total] = await qb.getManyAndCount();
    return { claims, total, page, limit };
  }

  async findOne(id: string): Promise<Claim> {
    const claim = await this.claimRepo.findOne({ where: { id } });
    if (!claim) {
      throw new NotFoundException(`Claim ${id} not found`);
    }
    return claim;
  }

  async update(id: string, dto: UpdateClaimDto): Promise<Claim> {
    const claim = await this.findOne(id);
    Object.assign(claim, dto);
    return this.claimRepo.save(claim);
  }

  async remove(id: string): Promise<void> {
    const claim = await this.findOne(id);
    await this.claimRepo.remove(claim);
  }

  async transition(id: string, targetStatus: ClaimStatus): Promise<Claim> {
    const claim = await this.findOne(id);
    const allowed = CLAIM_STATUS_TRANSITIONS[claim.status];

    if (!allowed.includes(targetStatus)) {
      throw new BadRequestException(
        `Cannot transition from '${claim.status}' to '${targetStatus}'. Allowed: [${allowed.join(', ')}]`,
      );
    }

    claim.status = targetStatus;
    return this.claimRepo.save(claim);
  }
}
