import { PartialType } from '@nestjs/mapped-types';
import { CreateRegionTransferDto } from './create-region-transfer.dto';

export class UpdateRegionTransferDto extends PartialType(CreateRegionTransferDto) {}
