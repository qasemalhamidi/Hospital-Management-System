import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { Patient } from './entities/patient.entity';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';

@Injectable()
export class PatientsService {
  constructor(
    @InjectRepository(Patient) private readonly patientsRepo: Repository<Patient>,
  ) {}

  private async generatePatientNumber(): Promise<string> {
    const count = await this.patientsRepo.count();
    const year = new Date().getFullYear();
    return `P-${year}-${String(count + 1).padStart(5, '0')}`;
  }

  async create(dto: CreatePatientDto): Promise<Patient> {
    const patient = this.patientsRepo.create({
      ...dto,
      patientNumber: await this.generatePatientNumber(),
    });
    return this.patientsRepo.save(patient);
  }

  async findAll(search?: string, page = 1, limit = 20) {
    const where = search
      ? [
          { firstName: Like(`%${search}%`) },
          { lastName: Like(`%${search}%`) },
          { patientNumber: Like(`%${search}%`) },
          { phone: Like(`%${search}%`) },
        ]
      : {};

    const [items, total] = await this.patientsRepo.findAndCount({
      where,
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return { items, total, page, limit };
  }

  async findOne(id: number): Promise<Patient> {
    const patient = await this.patientsRepo.findOne({ where: { id } });
    if (!patient) throw new NotFoundException('Patient not found');
    return patient;
  }

  async update(id: number, dto: UpdatePatientDto): Promise<Patient> {
    const patient = await this.findOne(id);
    Object.assign(patient, dto);
    return this.patientsRepo.save(patient);
  }

  async remove(id: number): Promise<void> {
    // Soft delete, matching the FastAPI service's is_active flag semantics.
    const patient = await this.findOne(id);
    patient.isActive = false;
    await this.patientsRepo.save(patient);
  }
}
