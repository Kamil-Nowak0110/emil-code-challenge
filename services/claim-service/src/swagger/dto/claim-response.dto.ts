import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ClaimStatus } from '../../claims/claim-status.enum';

export class ClaimResponseDto {
  @ApiProperty({ format: 'uuid', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  id!: string;

  @ApiProperty({ example: 'demo-user-123' })
  userId!: string;

  @ApiProperty({ example: 'POL-2024-1042' })
  policyNumber!: string;

  @ApiProperty({ example: '2024-05-12' })
  incidentDate!: string;

  @ApiProperty({ example: 'Water damage from burst pipe in kitchen.' })
  description!: string;

  @ApiProperty({ enum: ClaimStatus, example: ClaimStatus.OPEN })
  status!: ClaimStatus;

  @ApiProperty({ example: 'property_damage' })
  claimType!: string;

  @ApiProperty({ example: 'customer@example.com' })
  contactEmail!: string;

  @ApiPropertyOptional({ example: '+491701234567' })
  contactPhone!: string | null;

  @ApiPropertyOptional({ example: { estimatedDamage: 4500 } })
  metadata!: Record<string, unknown>;

  @ApiProperty({ example: '2024-05-12T10:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: '2024-05-12T10:00:00.000Z' })
  updatedAt!: string;
}

export class PaginatedClaimsResponseDto {
  @ApiProperty({ type: [ClaimResponseDto] })
  claims!: ClaimResponseDto[];

  @ApiProperty({ example: 42 })
  total!: number;

  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 20 })
  limit!: number;
}
