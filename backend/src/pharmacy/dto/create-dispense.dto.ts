import { IsInt, IsOptional, IsString } from 'class-validator';

export class CreateDispenseDto {
  @IsInt()
  prescriptionId: number;

  @IsInt()
  medicineId: number;

  @IsInt()
  quantity: number;

  @IsOptional()
  @IsString()
  notes?: string;
}
