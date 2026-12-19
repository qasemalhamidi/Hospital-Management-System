import { PartialType } from '@nestjs/mapped-types';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { CreateLabTestDto } from './create-lab-test.dto';
import { LabStatus } from '../entities/lab-test.entity';

export class UpdateLabTestDto extends PartialType(CreateLabTestDto) {
  @IsOptional()
  @IsEnum(LabStatus)
  status?: LabStatus;

  @IsOptional()
  @IsString()
  result?: string;
}
