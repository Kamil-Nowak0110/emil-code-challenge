import { ApiProperty } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({ example: 'ok' })
  status!: string;

  @ApiProperty({ example: '2024-05-12T10:00:00.000Z' })
  timestamp!: string;

  @ApiProperty({ example: 'claim-service' })
  service!: string;
}
