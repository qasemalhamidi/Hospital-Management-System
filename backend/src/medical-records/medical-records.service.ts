import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MedicalRecord } from './entities/medical-record.entity';
import { Prescription } from './entities/prescription.entity';
import { CreateMedicalRecordDto } from './dto/create-medical-record.dto';
import { UpdateMedicalRecordDto } from './dto/update-medical-record.dto';

@Injectable()
export class MedicalRecordsService {
  constructor(
    @InjectRepository(MedicalRecord) private readonly recordsRepo: Repository<MedicalRecord>,
    @InjectRepository(Prescription) private readonly prescriptionsRepo: Repository<Prescription>,
  ) {}

  create(dto: CreateMedicalRecordDto): Promise<MedicalRecord> {
    const record = this.recordsRepo.create({
      ...dto,
      prescriptions: dto.prescriptions?.map((p) => this.prescriptionsRepo.create(p)),
    });
    return this.recordsRepo.save(record);
  }

  async findAll(params: { page?: number; limit?: number; patientId?: number; doctorId?: number }) {
    const { page = 1, limit = 20, patientId, doctorId } = params;
    const where: any = {};
    if (patientId) where.patientId = patientId;
    if (doctorId) where.doctorId = doctorId;

    const [items, total] = await this.recordsRepo.findAndCount({
      where,
      skip: (page - 1) * limit,
      take: limit,
      order: { visitDate: 'DESC' },
    });
    return { items, total, page, limit };
  }

  async findOne(id: number): Promise<MedicalRecord> {
    const record = await this.recordsRepo.findOne({ where: { id } });
    if (!record) throw new NotFoundException('Medical record not found');
    return record;
  }

  async update(id: number, dto: UpdateMedicalRecordDto): Promise<MedicalRecord> {
    const record = await this.findOne(id);
    const { prescriptions, ...rest } = dto;
    Object.assign(record, rest);
    if (prescriptions) {
      record.prescriptions = prescriptions.map((p) => this.prescriptionsRepo.create(p));
    }
    return this.recordsRepo.save(record);
  }

  async remove(id: number): Promise<void> {
    const record = await this.findOne(id);
    await this.recordsRepo.remove(record);
  }
}
