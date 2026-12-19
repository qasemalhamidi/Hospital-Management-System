import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { Medicine } from './entities/medicine.entity';
import { Dispense, DispenseStatus } from './entities/dispense.entity';
import { CreateMedicineDto } from './dto/create-medicine.dto';
import { UpdateMedicineDto } from './dto/update-medicine.dto';
import { CreateDispenseDto } from './dto/create-dispense.dto';

@Injectable()
export class PharmacyService {
  constructor(
    @InjectRepository(Medicine) private readonly medicinesRepo: Repository<Medicine>,
    @InjectRepository(Dispense) private readonly dispensesRepo: Repository<Dispense>,
  ) {}

  // ─── Medicines ─────────────────────────────────────────────────────────────
  createMedicine(dto: CreateMedicineDto): Promise<Medicine> {
    const medicine = this.medicinesRepo.create(dto as any);
    return this.medicinesRepo.save(medicine) as unknown as Promise<Medicine>;
  }

  async findAllMedicines(search?: string, lowStockOnly = false) {
    const where = search ? { name: Like(`%${search}%`) } : {};
    const medicines = await this.medicinesRepo.find({ where, order: { name: 'ASC' } });
    return lowStockOnly ? medicines.filter((m) => m.isLowStock) : medicines;
  }

  async findOneMedicine(id: number): Promise<Medicine> {
    const medicine = await this.medicinesRepo.findOne({ where: { id } });
    if (!medicine) throw new NotFoundException('Medicine not found');
    return medicine;
  }

  async updateMedicine(id: number, dto: UpdateMedicineDto): Promise<Medicine> {
    const medicine = await this.findOneMedicine(id);
    Object.assign(medicine, dto);
    return this.medicinesRepo.save(medicine);
  }

  async removeMedicine(id: number): Promise<void> {
    const medicine = await this.findOneMedicine(id);
    medicine.isActive = false;
    await this.medicinesRepo.save(medicine);
  }

  // ─── Dispenses ─────────────────────────────────────────────────────────────
  async createDispense(dto: CreateDispenseDto): Promise<Dispense> {
    const medicine = await this.findOneMedicine(dto.medicineId);
    if (medicine.stock < dto.quantity) {
      throw new BadRequestException('Insufficient stock');
    }
    const dispense = this.dispensesRepo.create(dto);
    return this.dispensesRepo.save(dispense);
  }

  async findAllDispenses(status?: string) {
    const where = status ? { status: status as DispenseStatus } : {};
    return this.dispensesRepo.find({ where, order: { createdAt: 'DESC' } });
  }

  async completeDispense(id: number, dispensedBy: number): Promise<Dispense> {
    const dispense = await this.dispensesRepo.findOne({ where: { id }, relations: ['medicine'] });
    if (!dispense) throw new NotFoundException('Dispense not found');
    if (dispense.status !== DispenseStatus.PENDING) {
      throw new BadRequestException('Dispense already processed');
    }

    const medicine = await this.findOneMedicine(dispense.medicineId);
    if (medicine.stock < dispense.quantity) {
      throw new BadRequestException('Insufficient stock');
    }
    medicine.stock -= dispense.quantity;
    await this.medicinesRepo.save(medicine);

    dispense.status = DispenseStatus.DISPENSED;
    dispense.dispensedBy = dispensedBy;
    dispense.dispensedAt = new Date();
    return this.dispensesRepo.save(dispense);
  }
}
