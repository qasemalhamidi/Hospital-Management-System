import { IsInt, IsOptional, IsString } from 'class-validator';

export class CreateDoctorDto {
  @IsInt()
  userId: number;

  @IsString()
  specialization: string;

  @IsString()
  department: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsString()
  workingHours?: string;

  @IsOptional()
  consultationFee?: number;
}
