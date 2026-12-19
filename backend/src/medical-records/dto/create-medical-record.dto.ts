import { Type } from 'class-transformer';
import { IsArray, IsDateString, IsInt, IsOptional, IsString, ValidateNested } from 'class-validator';
import { CreatePrescriptionDto } from './create-prescription.dto';

export class CreateMedicalRecordDto {
  @IsInt()
  patientId: number;

  @IsInt()
  doctorId: number;

  @IsOptional()
  @IsInt()
  appointmentId?: number;

  @IsDateString()
  visitDate: string;

  @IsOptional()
  @IsString()
  chiefComplaint?: string;

  @IsString()
  diagnosis: string;

  @IsOptional()
  @IsString()
  treatment?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsDateString()
  followUpDate?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePrescriptionDto)
  prescriptions?: CreatePrescriptionDto[];
}
