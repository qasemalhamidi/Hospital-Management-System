import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { PharmacyService } from './pharmacy.service';
import { CreateMedicineDto } from './dto/create-medicine.dto';
import { UpdateMedicineDto } from './dto/update-medicine.dto';
import { CreateDispenseDto } from './dto/create-dispense.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@Controller('api/v1/pharmacy')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PharmacyController {
  constructor(private readonly pharmacyService: PharmacyService) {}

  // ─── Medicines ─────────────────────────────────────────────────────────────
  @Post('medicines')
  @Roles(UserRole.ADMIN, UserRole.PHARMACIST)
  createMedicine(@Body() dto: CreateMedicineDto) {
    return this.pharmacyService.createMedicine(dto);
  }

  @Get('medicines')
  @Roles(UserRole.ADMIN, UserRole.PHARMACIST, UserRole.DOCTOR)
  findAllMedicines(@Query('search') search?: string, @Query('lowStockOnly') lowStockOnly?: string) {
    return this.pharmacyService.findAllMedicines(search, lowStockOnly === 'true');
  }

  @Get('medicines/:id')
  @Roles(UserRole.ADMIN, UserRole.PHARMACIST, UserRole.DOCTOR)
  findOneMedicine(@Param('id', ParseIntPipe) id: number) {
    return this.pharmacyService.findOneMedicine(id);
  }

  @Patch('medicines/:id')
  @Roles(UserRole.ADMIN, UserRole.PHARMACIST)
  updateMedicine(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMedicineDto) {
    return this.pharmacyService.updateMedicine(id, dto);
  }

  @Delete('medicines/:id')
  @Roles(UserRole.ADMIN)
  removeMedicine(@Param('id', ParseIntPipe) id: number) {
    return this.pharmacyService.removeMedicine(id);
  }

  // ─── Dispenses ─────────────────────────────────────────────────────────────
  @Post('dispenses')
  @Roles(UserRole.ADMIN, UserRole.PHARMACIST)
  createDispense(@Body() dto: CreateDispenseDto) {
    return this.pharmacyService.createDispense(dto);
  }

  @Get('dispenses')
  @Roles(UserRole.ADMIN, UserRole.PHARMACIST)
  findAllDispenses(@Query('status') status?: string) {
    return this.pharmacyService.findAllDispenses(status);
  }

  @Patch('dispenses/:id/complete')
  @Roles(UserRole.ADMIN, UserRole.PHARMACIST)
  completeDispense(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: User) {
    return this.pharmacyService.completeDispense(id, user.id);
  }
}
