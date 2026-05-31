import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

@Injectable()
export class AdminApiKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const expected = this.config.get<string>('FUNNEL_ADMIN_API_KEY');

    if (!expected) {
      return true;
    }

    const provided =
      request.header('x-api-key') ?? request.header('X-API-Key');

    if (!provided || provided !== expected) {
      throw new UnauthorizedException('Invalid or missing X-API-Key header');
    }

    return true;
  }
}
