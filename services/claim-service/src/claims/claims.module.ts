import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Claim } from './entities/claim.entity';
import { ClaimsService } from './claims.service';
import { ClaimsController } from './claims.controller';
import { ClaimsGrpcController } from './claims.grpc-controller';

@Module({
  imports: [TypeOrmModule.forFeature([Claim])],
  controllers: [ClaimsController, ClaimsGrpcController],
  providers: [ClaimsService],
  exports: [ClaimsService],
})
export class ClaimsModule {}
