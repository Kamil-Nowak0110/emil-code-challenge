import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsObject,
} from 'class-validator';
import { FunnelConfigJson } from '../funnel.types';

export class CreateFunnelConfigDto {
  @ApiProperty({ example: 'default' })
  @IsString()
  @IsNotEmpty()
  slug!: string;

  @ApiProperty({ example: 'Default Claim Funnel' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty()
  @IsObject()
  config!: FunnelConfigJson;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  abVariant?: string;
}

export class UpdateFunnelConfigDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  config?: FunnelConfigJson;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  abVariant?: string;

  @ApiPropertyOptional({ description: 'Changelog note for version history' })
  @IsOptional()
  @IsString()
  changelog?: string;
}
