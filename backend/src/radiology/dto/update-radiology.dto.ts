import { PartialType } from '@nestjs/mapped-types';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { CreateRadiologyDto } from './create-radiology.dto';
import { ScanStatus } from '../entities/radiology.entity';

export class UpdateRadiologyDto extends PartialType(CreateRadiologyDto) {
  @IsOptional()
  @IsEnum(ScanStatus)
  status?: ScanStatus;

  @IsOptional()
  @IsString()
  report?: string;
}
