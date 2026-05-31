import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AdminApiKeyGuard } from '../common/guards/admin-api-key.guard';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiParam,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ClaimsService } from './claims.service';
import { CreateClaimDto } from './dto/create-claim.dto';
import { UpdateClaimDto } from './dto/update-claim.dto';
import { TransitionClaimDto } from './dto/transition-claim.dto';
import { ListClaimsQueryDto } from './dto/list-claims-query.dto';
import {
  ClaimResponseDto,
  PaginatedClaimsResponseDto,
} from '../swagger/dto/claim-response.dto';

@ApiTags('claims')
@Controller('api/v1/claims')
export class ClaimsController {
  constructor(private readonly claimsService: ClaimsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new claim',
    description:
      'Used by the embeddable widget after the customer completes the funnel. New claims start in `open` status.',
  })
  @ApiResponse({ status: 201, description: 'Claim created', type: ClaimResponseDto })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  create(@Body() dto: CreateClaimDto) {
    return this.claimsService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'List claims',
    description: 'Filter by `userId` and/or `status`. Supports pagination.',
  })
  @ApiResponse({ status: 200, type: PaginatedClaimsResponseDto })
  findAll(@Query() query: ListClaimsQueryDto) {
    return this.claimsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get claim by ID' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: ClaimResponseDto })
  @ApiNotFoundResponse({ description: 'Claim not found' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.claimsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update claim fields (not status)' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: ClaimResponseDto })
  @ApiNotFoundResponse({ description: 'Claim not found' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateClaimDto,
  ) {
    return this.claimsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a claim' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 204, description: 'Claim deleted' })
  @ApiNotFoundResponse({ description: 'Claim not found' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.claimsService.remove(id);
  }

  @Post(':id/transition')
  @UseGuards(AdminApiKeyGuard)
  @ApiSecurity('api-key')
  @ApiOperation({
    summary: 'Transition claim lifecycle status',
    description:
      '**Requires `X-API-Key`.** Valid paths: `open`→`in_review`, `in_review`→`closed`, `in_review`→`open`.',
  })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: ClaimResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid status transition' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid API key' })
  @ApiNotFoundResponse({ description: 'Claim not found' })
  transition(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: TransitionClaimDto,
  ) {
    return this.claimsService.transition(id, dto.targetStatus);
  }
}
