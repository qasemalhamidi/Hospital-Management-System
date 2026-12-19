import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Patient } from '../../patients/entities/patient.entity';
import { Doctor } from '../../doctors/entities/doctor.entity';

export enum LabStatus {
  ORDERED = 'ordered',
  COLLECTED = 'collected',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity('lab_tests')
export class LabTest {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'patient_id' })
  patientId: number;

  @ManyToOne(() => Patient, { eager: true })
  @JoinColumn({ name: 'patient_id' })
  patient: Patient;

  @Column({ name: 'doctor_id' })
  doctorId: number;

  @ManyToOne(() => Doctor, { eager: true })
  @JoinColumn({ name: 'doctor_id' })
  doctor: Doctor;

  @Column({ name: 'record_id', type: 'int', nullable: true })
  recordId: number | null;

  @Column({ name: 'test_type', length: 200 })
  testType: string;

  @Column({ name: 'test_date', type: 'date' })
  testDate: string;

  @Column({ type: 'text', nullable: true })
  result: string;

  @Column({ name: 'normal_range', length: 200, nullable: true })
  normalRange: string;

  @Column({ length: 50, nullable: true })
  unit: string;

  @Column({ type: 'enum', enum: LabStatus, default: LabStatus.ORDERED })
  status: LabStatus;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
