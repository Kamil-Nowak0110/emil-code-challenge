import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { ClaimsService } from './claims.service';
import { CreateClaimDto } from './dto/create-claim.dto';
import { UpdateClaimDto } from './dto/update-claim.dto';
import { ClaimStatus } from './claim-status.enum';
import { Claim } from './entities/claim.entity';

const STATUS_TO_PROTO: Record<ClaimStatus, number> = {
  [ClaimStatus.OPEN]: 1,
  [ClaimStatus.IN_REVIEW]: 2,
  [ClaimStatus.CLOSED]: 3,
};

const PROTO_TO_STATUS: Record<number, ClaimStatus> = {
  1: ClaimStatus.OPEN,
  2: ClaimStatus.IN_REVIEW,
  3: ClaimStatus.CLOSED,
};

function toProtoClaim(claim: Claim) {
  return {
    id: claim.id,
    user_id: claim.userId,
    policy_number: claim.policyNumber,
    incident_date: claim.incidentDate,
    description: claim.description,
    status: STATUS_TO_PROTO[claim.status],
    claim_type: claim.claimType,
    contact_email: claim.contactEmail,
    contact_phone: claim.contactPhone ?? '',
    metadata: JSON.stringify(claim.metadata ?? {}),
    created_at: claim.createdAt.toISOString(),
    updated_at: claim.updatedAt.toISOString(),
  };
}

@Controller()
export class ClaimsGrpcController {
  constructor(private readonly claimsService: ClaimsService) {}

  @GrpcMethod('ClaimService', 'CreateClaim')
  async createClaim(data: Record<string, string>) {
    const dto: CreateClaimDto = {
      userId: data.user_id,
      policyNumber: data.policy_number,
      incidentDate: data.incident_date,
      description: data.description,
      claimType: data.claim_type,
      contactEmail: data.contact_email,
      contactPhone: data.contact_phone || undefined,
      metadata: data.metadata ? JSON.parse(data.metadata) : undefined,
    };
    const claim = await this.claimsService.create(dto);
    return toProtoClaim(claim);
  }

  @GrpcMethod('ClaimService', 'GetClaim')
  async getClaim(data: { id: string }) {
    const claim = await this.claimsService.findOne(data.id);
    return toProtoClaim(claim);
  }

  @GrpcMethod('ClaimService', 'ListClaims')
  async listClaims(data: {
    user_id?: string;
    status?: number;
    page?: number;
    limit?: number;
  }) {
    const result = await this.claimsService.findAll({
      userId: data.user_id,
      status: data.status ? PROTO_TO_STATUS[data.status] : undefined,
      page: data.page || 1,
      limit: data.limit || 20,
    });
    return {
      claims: result.claims.map(toProtoClaim),
      total: result.total,
      page: result.page,
      limit: result.limit,
    };
  }

  @GrpcMethod('ClaimService', 'UpdateClaim')
  async updateClaim(data: Record<string, string>) {
    const dto: UpdateClaimDto = {};
    if (data.policy_number) dto.policyNumber = data.policy_number;
    if (data.incident_date) dto.incidentDate = data.incident_date;
    if (data.description) dto.description = data.description;
    if (data.claim_type) dto.claimType = data.claim_type;
    if (data.contact_email) dto.contactEmail = data.contact_email;
    if (data.contact_phone) dto.contactPhone = data.contact_phone;
    if (data.metadata) dto.metadata = JSON.parse(data.metadata);

    const claim = await this.claimsService.update(data.id, dto);
    return toProtoClaim(claim);
  }

  @GrpcMethod('ClaimService', 'DeleteClaim')
  async deleteClaim(data: { id: string }) {
    await this.claimsService.remove(data.id);
    return { success: true };
  }

  @GrpcMethod('ClaimService', 'TransitionClaim')
  async transitionClaim(data: { id: string; target_status: number }) {
    const targetStatus = PROTO_TO_STATUS[data.target_status];
    const claim = await this.claimsService.transition(data.id, targetStatus);
    return toProtoClaim(claim);
  }
}
