import { Controller, Get, Res } from '@nestjs/common';
import { ApiTags, ApiExcludeEndpoint, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Response } from 'express';
import { HealthResponseDto } from './swagger/dto/health-response.dto';

@ApiTags('health')
@Controller()
export class HealthController {
  @Get()
  @ApiExcludeEndpoint()
  root(@Res() res: Response) {
    return res.redirect('/api/docs');
  }

  @Get('health')
  @ApiOperation({ summary: 'Health check' })
  @ApiResponse({ status: 200, type: HealthResponseDto })
  check(): HealthResponseDto {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'claim-service',
    };
  }
}
