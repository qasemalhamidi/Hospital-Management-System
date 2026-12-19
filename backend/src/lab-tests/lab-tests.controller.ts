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
import { LabTestsService } from './lab-tests.service';
import { CreateLabTestDto } from './dto/create-lab-test.dto';
import { UpdateLabTestDto } from './dto/update-lab-test.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';

@Controller('api/v1/lab-tests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LabTestsController {
  constructor(private readonly labTestsService: LabTestsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.DOCTOR)
  create(@Body() dto: CreateLabTestDto) {
    return this.labTestsService.create(dto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.DOCTOR, UserRole.LAB_TECHNICIAN, UserRole.NURSE)
  findAll(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('patientId') patientId?: string,
    @Query('status') status?: string,
  ) {
    return this.labTestsService.findAll({
      page: +page,
      limit: +limit,
      patientId: patientId ? +patientId : undefined,
      status,
    });
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.DOCTOR, UserRole.LAB_TECHNICIAN, UserRole.NURSE)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.labTestsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.LAB_TECHNICIAN)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateLabTestDto) {
    return this.labTestsService.update(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.labTestsService.remove(id);
  }
}
