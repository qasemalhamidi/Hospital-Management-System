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
import { RadiologyService } from './radiology.service';
import { CreateRadiologyDto } from './dto/create-radiology.dto';
import { UpdateRadiologyDto } from './dto/update-radiology.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';

@Controller('api/v1/radiology')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RadiologyController {
  constructor(private readonly radiologyService: RadiologyService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.DOCTOR)
  create(@Body() dto: CreateRadiologyDto) {
    return this.radiologyService.create(dto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.DOCTOR, UserRole.NURSE)
  findAll(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('patientId') patientId?: string,
  ) {
    return this.radiologyService.findAll({
      page: +page,
      limit: +limit,
      patientId: patientId ? +patientId : undefined,
    });
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.DOCTOR, UserRole.NURSE)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.radiologyService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.DOCTOR)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRadiologyDto) {
    return this.radiologyService.update(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.radiologyService.remove(id);
  }
}
