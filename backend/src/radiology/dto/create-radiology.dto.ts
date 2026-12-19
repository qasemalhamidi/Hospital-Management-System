import { IsDateString, IsInt, IsOptional, IsString } from 'class-validator';

export class CreateRadiologyDto {
  @IsInt()
  patientId: number;

  @IsInt()
  doctorId: number;

  @IsString()
  scanType: string;

  @IsDateString()
  scanDate: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
