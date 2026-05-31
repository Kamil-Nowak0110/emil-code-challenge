import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiQuery,
  ApiSecurity,
  ApiParam,
  ApiResponse,
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { AdminApiKeyGuard } from '../common/guards/admin-api-key.guard';
import { FunnelService } from './funnel.service';
import {
  CreateFunnelConfigDto,
  UpdateFunnelConfigDto,
} from './dto/funnel-config.dto';

@ApiTags('funnel')
@Controller('api/v1/funnel')
export class FunnelController {
  constructor(private readonly funnelService: FunnelService) {}

  @Get('configs')
  @ApiOperation({
    summary: 'List all funnel configurations',
    description: 'Used by the Funnel Designer to populate the config dropdown.',
  })
  @ApiResponse({ status: 200, description: 'Array of funnel config entities' })
  findAll() {
    return this.funnelService.findAll();
  }

  @Get('configs/:slug')
  @ApiOperation({
    summary: 'Get active funnel by slug (widget)',
    description:
      '**Public.** The embeddable widget calls this on load. Returns the latest active config JSON for the given slug.',
  })
  @ApiParam({ name: 'slug', example: 'default' })
  @ApiQuery({ name: 'abVariant', required: false, example: 'A' })
  @ApiResponse({ status: 200, description: 'Funnel config entity with nested `config` JSON' })
  @ApiNotFoundResponse({ description: 'No active funnel for slug' })
  findBySlug(
    @Param('slug') slug: string,
    @Query('abVariant') abVariant?: string,
  ) {
    return this.funnelService.findBySlug(slug, abVariant);
  }

  @Get('configs/id/:id')
  @ApiOperation({ summary: 'Get funnel config by database ID' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiNotFoundResponse()
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.funnelService.findOne(id);
  }

  @Post('configs')
  @UseGuards(AdminApiKeyGuard)
  @ApiSecurity('api-key')
  @ApiOperation({ summary: 'Create a new funnel configuration' })
  @ApiUnauthorizedResponse()
  create(@Body() dto: CreateFunnelConfigDto) {
    return this.funnelService.create(dto);
  }

  @Put('configs/:id')
  @UseGuards(AdminApiKeyGuard)
  @ApiSecurity('api-key')
  @ApiOperation({
    summary: 'Publish funnel changes',
    description:
      '**Requires `X-API-Key`.** Updates config and increments version. Previous snapshot stored in version history.',
  })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiUnauthorizedResponse()
  @ApiNotFoundResponse()
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateFunnelConfigDto,
  ) {
    return this.funnelService.update(id, dto);
  }

  @Get('configs/:id/versions')
  @ApiOperation({ summary: 'List version history for a funnel' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiNotFoundResponse()
  getVersions(@Param('id', ParseUUIDPipe) id: string) {
    return this.funnelService.getVersionHistory(id);
  }

  @Post('configs/:id/rollback/:version')
  @UseGuards(AdminApiKeyGuard)
  @ApiSecurity('api-key')
  @ApiOperation({
    summary: 'Rollback to a previous version',
    description: '**Requires `X-API-Key`.** Restores config from history as a new version.',
  })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiParam({ name: 'version', example: '1' })
  @ApiUnauthorizedResponse()
  @ApiNotFoundResponse()
  rollback(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('version') version: string,
  ) {
    return this.funnelService.rollback(id, parseInt(version, 10));
  }
}
