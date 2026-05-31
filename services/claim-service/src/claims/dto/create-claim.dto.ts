import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsOptional,
  IsDateString,
  IsObject,
} from 'class-validator';

export class CreateClaimDto {
  @ApiProperty({ example: 'user-123' })
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @ApiProperty({ example: 'POL-2024-001' })
  @IsString()
  @IsNotEmpty()
  policyNumber!: string;

  @ApiProperty({ example: '2024-06-15' })
  @IsDateString()
  incidentDate!: string;

  @ApiProperty({ example: 'Water damage in kitchen from burst pipe' })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({ example: 'property_damage' })
  @IsString()
  @IsNotEmpty()
  claimType!: string;

  @ApiProperty({ example: 'customer@example.com' })
  @IsEmail()
  contactEmail!: string;

  @ApiPropertyOptional({ example: '+49123456789' })
  @IsOptional()
  @IsString()
  contactPhone?: string;

  @ApiPropertyOptional({ example: { estimatedDamage: 5000 } })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
