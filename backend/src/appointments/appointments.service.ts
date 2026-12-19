import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment } from './entities/appointment.entity';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment) private readonly apptRepo: Repository<Appointment>,
  ) {}

  create(dto: CreateAppointmentDto): Promise<Appointment> {
    const appt = this.apptRepo.create(dto);
    return this.apptRepo.save(appt);
  }

  async findAll(params: {
    page?: number;
    limit?: number;
    doctorId?: number;
    patientId?: number;
    date?: string;
    status?: string;
  }) {
    const { page = 1, limit = 20, doctorId, patientId, date, status } = params;
    const qb = this.apptRepo.createQueryBuilder('a')
      .leftJoinAndSelect('a.patient', 'patient')
      .leftJoinAndSelect('a.doctor', 'doctor')
      .leftJoinAndSelect('doctor.user', 'user');

    if (doctorId) qb.andWhere('a.doctorId = :doctorId', { doctorId });
    if (patientId) qb.andWhere('a.patientId = :patientId', { patientId });
    if (date) qb.andWhere('a.apptDate = :date', { date });
    if (status) qb.andWhere('a.status = :status', { status });

    qb.orderBy('a.apptDate', 'DESC').addOrderBy('a.apptTime', 'DESC');
    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  async findOne(id: number): Promise<Appointment> {
    const appt = await this.apptRepo.findOne({ where: { id } });
    if (!appt) throw new NotFoundException('Appointment not found');
    return appt;
  }

  async update(id: number, dto: UpdateAppointmentDto): Promise<Appointment> {
    const appt = await this.findOne(id);
    Object.assign(appt, dto);
    return this.apptRepo.save(appt);
  }

  async remove(id: number): Promise<void> {
    const appt = await this.findOne(id);
    await this.apptRepo.remove(appt);
  }
}
