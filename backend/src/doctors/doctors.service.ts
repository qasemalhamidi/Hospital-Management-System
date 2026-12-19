import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Doctor } from './entities/doctor.entity';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { UpdateDoctorDto } from './dto/update-doctor.dto';

@Injectable()
export class DoctorsService {
  constructor(
    @InjectRepository(Doctor) private readonly doctorsRepo: Repository<Doctor>,
  ) {}

  create(dto: CreateDoctorDto): Promise<Doctor> {
    const doctor = this.doctorsRepo.create(dto);
    return this.doctorsRepo.save(doctor);
  }

  findAll(activeOnly = false): Promise<Doctor[]> {
    return this.doctorsRepo.find({
      where: activeOnly ? { isActive: true } : {},
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Doctor> {
    const doctor = await this.doctorsRepo.findOne({ where: { id } });
    if (!doctor) throw new NotFoundException('Doctor not found');
    return doctor;
  }

  async update(id: number, dto: UpdateDoctorDto): Promise<Doctor> {
    const doctor = await this.findOne(id);
    Object.assign(doctor, dto);
    return this.doctorsRepo.save(doctor);
  }

  async remove(id: number): Promise<void> {
    const doctor = await this.findOne(id);
    doctor.isActive = false;
    await this.doctorsRepo.save(doctor);
  }
}
