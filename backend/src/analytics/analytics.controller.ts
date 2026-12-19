import { Controller, Get, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';

@Controller('api/v1/analytics')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('overview')
  @Roles(UserRole.ADMIN, UserRole.DOCTOR, UserRole.RECEPTIONIST)
  overview() {
    return this.analyticsService.overview();
  }

  @Get('appointments-by-month')
  @Roles(UserRole.ADMIN, UserRole.DOCTOR, UserRole.RECEPTIONIST)
  appointmentsByMonth() {
    return this.analyticsService.appointmentsByMonth();
  }

  @Get('revenue-by-month')
  @Roles(UserRole.ADMIN)
  revenueByMonth() {
    return this.analyticsService.revenueByMonth();
  }

  @Get('patients-by-gender')
  @Roles(UserRole.ADMIN, UserRole.DOCTOR)
  patientsByGender() {
    return this.analyticsService.patientsByGender();
  }

  @Get('upcoming-appointments')
  @Roles(UserRole.ADMIN, UserRole.DOCTOR, UserRole.NURSE, UserRole.RECEPTIONIST)
  upcomingAppointments() {
    return this.analyticsService.upcomingAppointments();
  }
}
