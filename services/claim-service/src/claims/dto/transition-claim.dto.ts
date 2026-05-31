import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { ClaimStatus } from '../claim-status.enum';

export class TransitionClaimDto {
  @ApiProperty({
    enum: ClaimStatus,
    enumName: 'ClaimStatus',
    example: ClaimStatus.IN_REVIEW,
    description: 'Target lifecycle status',
  })
  @IsEnum(ClaimStatus)
  targetStatus!: ClaimStatus;
}
