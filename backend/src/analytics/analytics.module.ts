import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Patient } from '../patients/entities/patient.entity';
import { Doctor } from '../doctors/entities/doctor.entity';
import { Appointment } from '../appointments/entities/appointment.entity';
import { Invoice } from '../billing/entities/invoice.entity';
import { LabTest } from '../lab-tests/entities/lab-test.entity';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';

@Module({
  // Import the entities' TypeOrmModule.forFeature() directly rather than relying on
  // each feature module to re-export it — this is what actually makes @InjectRepository
  // work here, and keeps AnalyticsModule decoupled from the other modules' internals.
  imports: [TypeOrmModule.forFeature([Patient, Doctor, Appointment, Invoice, LabTest])],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
})
export class AnalyticsModule {}
