import { Module, OnModuleInit } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FunnelConfig } from './entities/funnel-config.entity';
import { FunnelVersion } from './entities/funnel-version.entity';
import { FunnelService } from './funnel.service';
import { FunnelController } from './funnel.controller';

@Module({
  imports: [TypeOrmModule.forFeature([FunnelConfig, FunnelVersion])],
  controllers: [FunnelController],
  providers: [FunnelService],
  exports: [FunnelService],
})
export class FunnelModule implements OnModuleInit {
  constructor(private readonly funnelService: FunnelService) {}

  async onModuleInit() {
    await this.funnelService.seedDefault();
  }
}
