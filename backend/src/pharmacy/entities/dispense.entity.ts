import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Medicine } from './medicine.entity';
import { Prescription } from '../../medical-records/entities/prescription.entity';

export enum DispenseStatus {
  PENDING = 'pending',
  DISPENSED = 'dispensed',
  CANCELLED = 'cancelled',
}

@Entity('dispenses')
export class Dispense {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'prescription_id' })
  prescriptionId: number;

  @ManyToOne(() => Prescription)
  @JoinColumn({ name: 'prescription_id' })
  prescription: Prescription;

  @Column({ name: 'medicine_id' })
  medicineId: number;

  @ManyToOne(() => Medicine, { eager: true })
  @JoinColumn({ name: 'medicine_id' })
  medicine: Medicine;

  @Column({ type: 'int', default: 1 })
  quantity: number;

  @Column({ type: 'enum', enum: DispenseStatus, default: DispenseStatus.PENDING })
  status: DispenseStatus;

  @Column({ name: 'dispensed_by', type: 'int', nullable: true })
  dispensedBy: number | null;

  @Column({ name: 'dispensed_at', type: 'timestamp', nullable: true })
  dispensedAt: Date | null;

  @Column({ length: 500, nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
