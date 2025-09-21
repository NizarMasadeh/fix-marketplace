import { Module } from '@nestjs/common';
import { RegionTransferService } from './region-transfer.service';
import { HttpModule } from '@nestjs/axios';
import { RegionTransferController } from './region-transfer.controller';

@Module({
  imports: [HttpModule],
  controllers: [RegionTransferController],
  providers: [RegionTransferService],
  exports: [RegionTransferService],
})
export class RegionTransferModule { }
