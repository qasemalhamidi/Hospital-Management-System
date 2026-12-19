import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient } from '../patients/entities/patient.entity';
import { Doctor } from '../doctors/entities/doctor.entity';
import { Appointment, AppointmentStatus } from '../appointments/entities/appointment.entity';
import { Invoice, InvoiceStatus } from '../billing/entities/invoice.entity';
import { LabTest, LabStatus } from '../lab-tests/entities/lab-test.entity';

const MONTHS_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const MONTHS_EN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Patient) private readonly patientsRepo: Repository<Patient>,
    @InjectRepository(Doctor) private readonly doctorsRepo: Repository<Doctor>,
    @InjectRepository(Appointment) private readonly apptRepo: Repository<Appointment>,
    @InjectRepository(Invoice) private readonly invoicesRepo: Repository<Invoice>,
    @InjectRepository(LabTest) private readonly labTestsRepo: Repository<LabTest>,
  ) {}

  async overview() {
    const today = new Date().toISOString().slice(0, 10);
    const monthStart = `${today.slice(0, 7)}-01`;

    const totalPatients = await this.patientsRepo.count();
    const newPatientsMonth = await this.patientsRepo
      .createQueryBuilder('p')
      .where('p.createdAt >= :monthStart', { monthStart })
      .getCount();

    const totalAppts = await this.apptRepo.count();
    const todayAppts = await this.apptRepo.count({ where: { apptDate: today } });
    const completedAppts = await this.apptRepo.count({ where: { status: AppointmentStatus.COMPLETED } });

    const { sum: totalRevenue } = await this.invoicesRepo
      .createQueryBuilder('i')
      .select('COALESCE(SUM(i.paidAmount), 0)', 'sum')
      .getRawOne();
    const { sum: monthRevenue } = await this.invoicesRepo
      .createQueryBuilder('i')
      .select('COALESCE(SUM(i.paidAmount), 0)', 'sum')
      .where('i.createdAt >= :monthStart', { monthStart })
      .getRawOne();
    const pendingInvoices = await this.invoicesRepo.count({ where: { status: InvoiceStatus.PENDING } });

    const pendingLab = await this.labTestsRepo
      .createQueryBuilder('l')
      .where('l.status IN (:...statuses)', {
        statuses: [LabStatus.ORDERED, LabStatus.COLLECTED, LabStatus.PROCESSING],
      })
      .getCount();

    const totalDoctors = await this.doctorsRepo.count();

    return {
      patients: { total: totalPatients, newThisMonth: newPatientsMonth },
      appointments: {
        total: totalAppts,
        today: todayAppts,
        completed: completedAppts,
        completionRate: totalAppts > 0 ? Math.round((completedAppts / totalAppts) * 100) : 0,
      },
      revenue: {
        total: Number(totalRevenue) || 0,
        thisMonth: Number(monthRevenue) || 0,
        pendingInvoices,
      },
      lab: { pending: pendingLab },
      doctors: { total: totalDoctors },
    };
  }

  async appointmentsByMonth() {
    const rows = await this.apptRepo
      .createQueryBuilder('a')
      .select("EXTRACT(MONTH FROM a.apptDate)", 'month')
      .addSelect("EXTRACT(YEAR FROM a.apptDate)", 'year')
      .addSelect('COUNT(a.id)', 'count')
      .groupBy('year')
      .addGroupBy('month')
      .orderBy('year')
      .addOrderBy('month')
      .limit(12)
      .getRawMany();

    return rows.map((r) => ({
      monthAr: MONTHS_AR[Number(r.month) - 1],
      monthEn: MONTHS_EN[Number(r.month) - 1],
      year: Number(r.year),
      count: Number(r.count),
    }));
  }

  async revenueByMonth() {
    const rows = await this.invoicesRepo
      .createQueryBuilder('i')
      .select("EXTRACT(MONTH FROM i.createdAt)", 'month')
      .addSelect("EXTRACT(YEAR FROM i.createdAt)", 'year')
      .addSelect('SUM(i.paidAmount)', 'revenue')
      .groupBy('year')
      .addGroupBy('month')
      .orderBy('year')
      .addOrderBy('month')
      .limit(12)
      .getRawMany();

    return rows.map((r) => ({
      monthAr: MONTHS_AR[Number(r.month) - 1],
      monthEn: MONTHS_EN[Number(r.month) - 1],
      year: Number(r.year),
      revenue: Number(r.revenue) || 0,
    }));
  }

  async patientsByGender() {
    const rows = await this.patientsRepo
      .createQueryBuilder('p')
      .select('p.gender', 'gender')
      .addSelect('COUNT(p.id)', 'count')
      .groupBy('p.gender')
      .getRawMany();
    return rows.map((r) => ({ gender: r.gender, count: Number(r.count) }));
  }

  async upcomingAppointments() {
    const today = new Date();
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);

    const appts = await this.apptRepo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.patient', 'patient')
      .leftJoinAndSelect('a.doctor', 'doctor')
      .leftJoinAndSelect('doctor.user', 'user')
      .where('a.apptDate >= :today', { today: today.toISOString().slice(0, 10) })
      .andWhere('a.apptDate <= :nextWeek', { nextWeek: nextWeek.toISOString().slice(0, 10) })
      .andWhere('a.status IN (:...statuses)', {
        statuses: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED],
      })
      .orderBy('a.apptDate', 'ASC')
      .addOrderBy('a.apptTime', 'ASC')
      .limit(10)
      .getMany();

    return appts.map((a) => ({
      id: a.id,
      patientName: a.patient?.fullName ?? `#${a.patientId}`,
      doctorName: a.doctor?.user?.fullName ?? `#${a.doctorId}`,
      apptDate: a.apptDate,
      apptTime: a.apptTime,
      status: a.status,
      reason: a.reason,
    }));
  }
}
