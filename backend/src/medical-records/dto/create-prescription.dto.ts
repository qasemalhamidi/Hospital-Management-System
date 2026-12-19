import { IsOptional, IsString } from 'class-validator';

export class CreatePrescriptionDto {
  @IsString()
  medicineName: string;

  @IsString()
  dosage: string;

  @IsString()
  frequency: string;

  @IsOptional()
  @IsString()
  duration?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
