import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { BillingService } from './billing.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@Controller('api/v1/billing')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Post('invoices')
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST)
  create(@Body() dto: CreateInvoiceDto, @CurrentUser() user: User) {
    return this.billingService.create(dto, user.id);
  }

  @Get('invoices')
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST)
  findAll(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('patientId') patientId?: string,
    @Query('status') status?: string,
  ) {
    return this.billingService.findAll({
      page: +page,
      limit: +limit,
      patientId: patientId ? +patientId : undefined,
      status,
    });
  }

  @Get('invoices/:id')
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.billingService.findOne(id);
  }

  @Post('invoices/:id/payments')
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST)
  addPayment(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreatePaymentDto,
    @CurrentUser() user: User,
  ) {
    return this.billingService.addPayment(id, dto, user.id);
  }

  @Patch('invoices/:id/cancel')
  @Roles(UserRole.ADMIN)
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.billingService.cancel(id);
  }
}
