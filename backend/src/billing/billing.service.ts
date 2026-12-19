import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice, InvoiceStatus } from './entities/invoice.entity';
import { InvoiceItem } from './entities/invoice-item.entity';
import { Payment } from './entities/payment.entity';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { CreatePaymentDto } from './dto/create-payment.dto';

@Injectable()
export class BillingService {
  constructor(
    @InjectRepository(Invoice) private readonly invoicesRepo: Repository<Invoice>,
    @InjectRepository(InvoiceItem) private readonly itemsRepo: Repository<InvoiceItem>,
    @InjectRepository(Payment) private readonly paymentsRepo: Repository<Payment>,
  ) {}

  private async generateInvoiceNumber(): Promise<string> {
    const count = await this.invoicesRepo.count();
    const year = new Date().getFullYear();
    return `INV-${year}-${String(count + 1).padStart(5, '0')}`;
  }

  async create(dto: CreateInvoiceDto, createdBy: number): Promise<Invoice> {
    const items = dto.items.map((i) =>
      this.itemsRepo.create({
        description: i.description,
        quantity: i.quantity,
        unitPrice: String(i.unitPrice),
        total: String(i.quantity * i.unitPrice),
      }),
    );
    const subtotal = items.reduce((sum, i) => sum + Number(i.total), 0);
    const discount = dto.discount ?? 0;
    const tax = dto.tax ?? 0;
    const total = subtotal - discount + tax;

    const invoice = this.invoicesRepo.create({
      invoiceNumber: await this.generateInvoiceNumber(),
      patientId: dto.patientId,
      appointmentId: dto.appointmentId,
      issueDate: dto.issueDate,
      dueDate: dto.dueDate,
      subtotal: String(subtotal),
      discount: String(discount),
      tax: String(tax),
      total: String(total),
      paidAmount: '0',
      status: InvoiceStatus.PENDING,
      notes: dto.notes,
      createdBy,
      items,
    });
    return this.invoicesRepo.save(invoice);
  }

  async findAll(params: { page?: number; limit?: number; patientId?: number; status?: string }) {
    const { page = 1, limit = 20, patientId, status } = params;
    const where: any = {};
    if (patientId) where.patientId = patientId;
    if (status) where.status = status;

    const [items, total] = await this.invoicesRepo.findAndCount({
      where,
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });
    return { items, total, page, limit };
  }

  async findOne(id: number): Promise<Invoice> {
    const invoice = await this.invoicesRepo.findOne({ where: { id } });
    if (!invoice) throw new NotFoundException('Invoice not found');
    return invoice;
  }

  async addPayment(invoiceId: number, dto: CreatePaymentDto, receivedBy: number): Promise<Invoice> {
    const invoice = await this.findOne(invoiceId);
    if (invoice.status === InvoiceStatus.CANCELLED) {
      throw new BadRequestException('Cannot pay a cancelled invoice');
    }

    await this.paymentsRepo.save(
      this.paymentsRepo.create({
        invoiceId,
        amount: String(dto.amount),
        method: dto.method,
        reference: dto.reference,
        notes: dto.notes,
        receivedBy,
      }),
    );

    // Update only the invoice's own columns (not the cascaded relations) so the
    // stale in-memory `payments` list can't make TypeORM detach the new payment.
    const paidAmount = Number(invoice.paidAmount) + dto.amount;
    const status = paidAmount >= Number(invoice.total) ? InvoiceStatus.PAID : InvoiceStatus.PARTIAL;
    await this.invoicesRepo.update(invoiceId, { paidAmount: String(paidAmount), status });

    return this.findOne(invoiceId);
  }

  async cancel(id: number): Promise<Invoice> {
    const invoice = await this.findOne(id);
    invoice.status = InvoiceStatus.CANCELLED;
    return this.invoicesRepo.save(invoice);
  }
}
