import { IsDateString, IsInt, IsOptional, IsString } from 'class-validator';

export class CreateLabTestDto {
  @IsInt()
  patientId: number;

  @IsInt()
  doctorId: number;

  @IsOptional()
  @IsInt()
  recordId?: number;

  @IsString()
  testType: string;

  @IsDateString()
  testDate: string;

  @IsOptional()
  @IsString()
  normalRange?: string;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
