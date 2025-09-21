import { Controller, Post } from '@nestjs/common';
import { RegionTransferService } from './region-transfer.service';

@Controller('transfer')
export class RegionTransferController {
    constructor(private readonly regionTransferService: RegionTransferService) { }

    @Post('regions')
    async transferRegions() {
        return this.regionTransferService.transferRegions();
    }
}